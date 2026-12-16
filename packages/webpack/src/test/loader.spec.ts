import path from 'node:path';
import { describe, test, expect } from 'vitest';
import { version as webpackVersion } from 'webpack';

import { compile, compileBundle, importAttributeRules } from './compiler.js';

const svgFixturePath = '__fixtures__/arrow.svg';

// `Rule.with`, for matching import attributes, is in webpack 5.92.0 and later.
// The min-bundler CI job runs the rest of the tests on earlier versions.
const [major = 0, minor = 0] = (webpackVersion ?? '').split('.').map(Number);
const hasRuleWith = major > 5 || (major === 5 && minor >= 92);

test('converts *.svg import into valid React component with svg[use], using defaults', async () => {
  const { stats, filesystem, outputPath } = await compile(svgFixturePath, {
    // the default uses [hash], which changes for every compilation
    svgAssetFilename: 'images/[name]-[contenthash].[ext]',
  });

  const statsJson = stats.toJson({ source: true, assets: true });
  const output = statsJson.modules?.[0].source;

  expect(String(output)).toMatchInlineSnapshot(`
    "import {createThemedExternalSvg} from "@svg-use/react";
      
    export const url = __webpack_public_path__ + "images/arrow-64a8a9d6d9a0ad2b.svg";
    export const id = "use-href-target";
    export const viewBox = "0 0 24 24";

    export const Component = createThemedExternalSvg({url, id, viewBox});"
  `);

  // TODO: Factor this out into a helper (findAsset)
  const emittedSvgAsset = statsJson.assets?.find(
    (asset) =>
      asset.type === 'asset' &&
      asset.emitted &&
      asset.info.sourceFilename === svgFixturePath,
  );

  expect(emittedSvgAsset).toBeDefined();
  expect(emittedSvgAsset!.name).toMatchInlineSnapshot(
    `"images/arrow-64a8a9d6d9a0ad2b.svg"`,
  );

  const emittedSvgContent = filesystem.readFileSync(
    path.join(outputPath, emittedSvgAsset!.name),
    'utf8',
  );

  expect(emittedSvgContent).toMatchInlineSnapshot(
    `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--svg-use-color-primary, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="use-href-target"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
  );
});

describe('plugin options', () => {
  test('accepts a custom function to configure a theme', async () => {
    const { stats, filesystem, outputPath } = await compile(svgFixturePath, {
      getThemeSubstitutions: ({ fills, strokes }) => {
        if (fills.size > 1 || strokes.size > 1) {
          throw new Error('Only one fill and stroke are supported');
        }
        return {
          fills: new Map(
            Array.from(fills.entries()).map(([k]) => [
              k,
              'var(--my-color-primary)',
            ]),
          ),
          strokes: new Map(
            Array.from(strokes.entries()).map(([k]) => [
              k,
              'var(--my-color-primary)',
            ]),
          ),
        };
      },
    });

    const statsJson = stats.toJson({ source: true, assets: true });

    const emittedSvgAsset = statsJson.assets?.find(
      (asset) =>
        asset.type === 'asset' &&
        asset.emitted &&
        asset.info.sourceFilename === svgFixturePath,
    );

    expect(emittedSvgAsset).toBeDefined();

    const emittedSvgContent = filesystem.readFileSync(
      path.join(outputPath, emittedSvgAsset!.name),
      'utf8',
    );

    expect(emittedSvgContent).toMatchInlineSnapshot(
      `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--my-color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="use-href-target"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
    );
  });

  test('accepts a custom id option', async () => {
    const { stats, filesystem, outputPath } = await compile(svgFixturePath, {
      getSvgIdAttribute: () => 'my-id',
    });

    const statsJson = stats.toJson({ source: true, assets: true });

    const emittedSvgAsset = statsJson.assets?.find(
      (asset) =>
        asset.type === 'asset' &&
        asset.emitted &&
        asset.info.sourceFilename === svgFixturePath,
    );

    expect(emittedSvgAsset).toBeDefined();

    const emittedSvgContent = filesystem.readFileSync(
      path.join(outputPath, emittedSvgAsset!.name),
      'utf8',
    );

    expect(emittedSvgContent).toMatchInlineSnapshot(
      `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--svg-use-color-primary, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="my-id"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
    );
  });
});

// TODO: Add a test that is even more integration-y, checking usage in a JS/TS file

describe.runIf(hasRuleWith)('import attributes', () => {
  test('matches rules by import attributes, including in the same module and dynamic imports', async () => {
    const { stats, filesystem, outputPath } = await compileBundle(
      '__fixtures__/attributes.js',
      importAttributeRules({
        svgAssetFilename: 'images/[name]-[contenthash].[ext]',
      }),
    );

    const statsJson = stats.toJson({ assets: true });
    const svgAssets = (statsJson.assets ?? [])
      .filter((asset) => asset.name.endsWith('.svg'))
      .map((asset) =>
        filesystem.readFileSync(path.join(outputPath, asset.name), 'utf8'),
      );

    // themed, unthemed, and the untouched original
    expect(svgAssets).toHaveLength(3);
    expect(
      svgAssets.filter((svg) =>
        String(svg).includes('var(--svg-use-color-primary, currentColor)'),
      ),
    ).toHaveLength(1);
    expect(
      svgAssets.filter((svg) => String(svg).includes('id="use-href-target"')),
    ).toHaveLength(2);

    const bundle = String(
      filesystem.readFileSync(path.join(outputPath, 'bundle.js'), 'utf8'),
    );
    expect(bundle).toContain('createThemedExternalSvg');
  });
});
