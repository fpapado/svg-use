import type { PluginOption, Plugin } from 'vite';
import svgUseRollupPlugin, { type PluginOptions } from '@svg-use/rollup';
import path from 'node:path/posix';
import stream from 'node:stream';
import { rewriteImportAttributes } from './rewriteImportAttributes.js';

export type { PluginOptions } from '@svg-use/rollup';

/**
 * The Rollup plugin, typed as a Vite plugin. Vite 8 runs on Rolldown, whose
 * plugin context lacks a few Rollup-only members (`cache`, `getWatchFiles`,
 * `setAssetSource`). The Rollup plugin does not use them, so the plugin is
 * compatible with Vite 6 to 8 at runtime, while its Rollup types are not.
 */
const svgUseRollup = (...args: Parameters<typeof svgUseRollupPlugin>): Plugin =>
  svgUseRollupPlugin(...args) as Plugin;

const DEV_PREFIX = '/@svg-use/';
const devPrefixedId = (id: string, serverBase: string = '') =>
  path.join(serverBase, DEV_PREFIX, id);

/**
 * A dev-only svg-use plugin, that serves transformed assets from memory, via
 * Vite's server middleware.
 */
function svgUseDevPlugin(userOptions?: PluginOptions): Plugin {
  const svgAssets: Map<string, string> = new Map();
  let serverBase: string | undefined;

  return {
    // Run before Vite's default plugins, which handle SVG files in a different way
    apply: 'serve',
    enforce: 'pre',
    configureServer(server) {
      serverBase = server.config.base;

      server.middlewares.use((req, res, next) => {
        const knownAsset = req.url && svgAssets.get(req.url);

        if (!knownAsset) {
          return next();
        }

        const fileContent = Buffer.from(knownAsset, 'utf8');
        const readStream = new stream.PassThrough();
        readStream.end(fileContent);
        res.writeHead(200, {
          'Content-Type': 'image/svg+xml',
        });
        readStream.pipe(res);
        return;
      });
    },
    ...svgUseRollup(userOptions, {
      emitSvgAsset: ({ moduleId, content }) => {
        // emitFile is not available in Vite dev mode, so we must serve
        // the transformed SVG manually from memory
        const prefixedId = devPrefixedId(moduleId, serverBase);

        svgAssets.set(prefixedId, content);

        return {
          /* NOTE: We want to access import.meta.url, in order to create a
           * fully-formed URL. However, if we wrote `new
           * URL(${JSON.stringify(prefixedId)}, import.meta.url), then
           * Vite's `vite:asset-import-meta-url` would pick it up, and
           * transform it to an `/@fs/`-prefixed asset reference.
           *
           * We _could_ decide to intercept `/@fs/`-prefixed references in
           * our server, but that seems ugly/hacky.
           *
           * Thus, we use @vite-ignore, which is Vite's built-in way of
           * skipping the default transform.
           */
          // `.href`, because the `url` export is a string, as in builds
          urlForJsModuleReference: `new URL(/* @vite-ignore */ ${JSON.stringify(prefixedId)}, import.meta.url).href`,
        };
      },
    }),
    name: 'svg-use-dev',
  };
}

/**
 * Rewrites svg-use import attributes to the equivalent query (e.g.
 * `with { type: 'svg-use' }` to `?svgUse`), because Vite does not reliably pass
 * import attributes to plugins: not at all in dev, only for dynamic imports in
 * Vite 6 builds, and not at all in Rolldown-based (Vite 8) builds.
 *
 * It has no `enforce`, so that it runs after Vite has transformed TS and JSX to
 * JS, but before Vite's import analysis and module graph.
 */
function svgUseImportAttributesPlugin(): Plugin {
  return {
    name: 'svg-use-import-attributes',
    transform(code, id) {
      return rewriteImportAttributes(code, id);
    },
  };
}

function svgUsePlugin(userOptions?: PluginOptions): PluginOption {
  return [
    svgUseDevPlugin(userOptions),
    svgUseImportAttributesPlugin(),
    {
      // Run before Vite's default plugins, which handle SVG files in a different way
      enforce: 'pre',
      apply: 'build',
      ...svgUseRollup(userOptions),
      name: 'svg-use-build',
    },
  ];
}

export default svgUsePlugin;
