import type { Plugin } from 'rollup';
import {
  createJsModule,
  transformSvgForUseHref,
  type TransformOptions,
  type ModuleFactoryOptions,
  defaultComponentFactory,
  defaultGetSvgIdAttribute,
  getDefaultThemeSubstitutionFunction,
  defaultFallbackRootFill,
  parseImportAttributes,
} from '@svg-use/core';
import path from 'node:path';
import process from 'node:process';
import fs from 'node:fs/promises';

export type PluginOptions = Partial<
  Pick<TransformOptions, 'getThemeSubstitutions' | 'fallbackRootFill'> &
    ModuleFactoryOptions & {
      getSvgIdAttribute: (info: {
        filename?: string;
        existingId?: string;
      }) => string;
    }
>;

type AdvancedOptions = {
  /**
   * A hook for changing the behavior of how an SVG asset is emitted, and its
   * URL resolved. Useful when implementing the Vite plugin, which does not
   * implement Rollup's `emitFile` method.
   *
   * You most likely do not need to configure this yourself.
   */
  emitSvgAsset?: ({
    moduleId,
    content,
  }: {
    moduleId: string;
    content: string;
  }) => {
    /**
     * A string that will be substituted as JS code when referencing the
     * asset's URL. NOTE: If you are returning a string literal, remember to
     * JSON.stringify it, otherwise it will be included verbatim.
     */
    urlForJsModuleReference: string;
  };
};

const splitQuery = (str: string) => str.split('?');

/**
 * The query that the import attributes are translated to, so that the rest of
 * the pipeline (and other plugins, such as Vite's) only deal with module ids.
 */
export const queryForImportAttributes = ({ theme }: { theme: boolean }) =>
  theme ? '?svgUse' : '?svgUse&noTheme';

const isRelevant = (id: string) => {
  const [originalPath, query] = splitQuery(id);
  return originalPath.endsWith('.svg') && query?.split('&').includes('svgUse');
};

const hasNoTheme = (id: string) => {
  const [, query] = splitQuery(id);
  return query?.split('&').includes('noTheme');
};

const defaultOptions = {
  componentFactory: defaultComponentFactory,
  getSvgIdAttribute: defaultGetSvgIdAttribute,
  getThemeSubstitutions: getDefaultThemeSubstitutionFunction(),
  fallbackRootFill: defaultFallbackRootFill,
} satisfies PluginOptions;

function svgUsePlugin(
  userOptions?: PluginOptions,
  advancedOptions: AdvancedOptions = {},
): Plugin {
  const options: Required<PluginOptions> = {
    ...defaultOptions,
    ...userOptions,
  };

  return {
    name: 'svg-use',
    async resolveId(source, importer, resolveOptions) {
      // `import ... from './icon.svg' with { type: 'svg-use' }`
      const parsedAttributes = parseImportAttributes(
        resolveOptions?.attributes,
      );

      if (parsedAttributes.type === 'failure') {
        this.error(`${parsedAttributes.error} (importing "${source}")`);
      }

      if (parsedAttributes.data !== null) {
        // Let other plugins and the default resolution handle aliases,
        // packages etc., then mark the resolved id for svg-use.
        const resolved = await this.resolve(source, importer, {
          ...resolveOptions,
          attributes: {},
          skipSelf: true,
        });

        if (resolved === null) {
          return null;
        }

        const [resolvedPath] = splitQuery(resolved.id);

        if (resolved.external || !resolvedPath?.endsWith('.svg')) {
          this.error(
            `The "svg-use" import attribute only supports local .svg files, but "${source}" resolved to "${resolved.id}"${resolved.external ? ' (external)' : ''}.`,
          );
        }

        return {
          id: resolvedPath + queryForImportAttributes(parsedAttributes.data),
          // The attributes are consumed here, and their meaning is carried by
          // the query. Without this, bundlers that key modules by attributes
          // (Rolldown's `experimental.importAttributes`, Rollup 5) would append
          // them to the id, e.g. `?svgUse&attributes=...`.
          attributes: {},
        };
      }

      if (!isRelevant(source)) {
        // other ids should be handled as usual
        return null;
      }

      const [withoutQuery, originalQuery] = splitQuery(source);

      const resolvedId =
        importer !== undefined
          ? path.resolve(path.dirname(importer), withoutQuery)
          : withoutQuery;

      return resolvedId + `?${originalQuery}`;
    },
    async load(id) {
      if (!isRelevant(id)) {
        return;
      }

      const [filepath] = splitQuery(id);
      const basename = path.basename(filepath);
      const absolutePath = path.resolve(process.cwd(), filepath);
      const source = await fs.readFile(filepath, 'utf-8');

      const res = transformSvgForUseHref(source, {
        // augment the existing function, with extra (filename) context
        getSvgIdAttribute: ({ existingId }) =>
          options.getSvgIdAttribute({ existingId, filename: basename }),
        getThemeSubstitutions: hasNoTheme(id)
          ? null
          : options.getThemeSubstitutions,
        fallbackRootFill: options.fallbackRootFill,
      });

      if (res.type === 'failure') {
        throw new Error(res.error);
      }

      const transformedSvg = res.data;

      let urlForJsModuleReference: string;

      if (advancedOptions.emitSvgAsset !== undefined) {
        const emit = advancedOptions.emitSvgAsset({
          moduleId: id,
          content: transformedSvg.content,
        });
        urlForJsModuleReference = emit.urlForJsModuleReference;
      } else {
        const referenceId = this.emitFile({
          type: 'asset',
          // Is provided as the [name] replacement in assetFilename
          name: basename,
          source: transformedSvg.content,
          // originalFileName is an on-disk absolute path, by convention
          originalFileName: absolutePath,
        });

        /**
         * @see https://rollupjs.org/plugin-development/#file-urls
         */
        urlForJsModuleReference = `import.meta.ROLLUP_FILE_URL_${referenceId}`;
      }

      const jsModuleContent = createJsModule(
        {
          url: urlForJsModuleReference,
          id: JSON.stringify(transformedSvg.id),
          viewBox: JSON.stringify(transformedSvg.viewBox),
        },
        {
          componentFactory: options.componentFactory,
        },
      );

      return jsModuleContent;
    },
  };
}

export default svgUsePlugin;
