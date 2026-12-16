import { test, expect, describe } from 'vitest';

import { build } from './compiler.js';
import path from 'node:path';
import process from 'node:process';
import type { OutputAsset, OutputChunk, RollupOutput } from 'rollup';

// Simplifies all paths, by having rollup run in the current directory
process.chdir(import.meta.dirname);

const svgFixturePath = '__fixtures__/arrow.svg';
const svgFixturePathWithSuffix = `${svgFixturePath}?svgUse`;

const findEntryChunk = (output: RollupOutput['output']) =>
  output.find((v) => v.type === 'chunk' && v.isEntry) as OutputChunk;

// Asset hashes differ between Rollup versions (tested in the min-bundler CI job),
// so snapshots of the JS chunks leave them out
const withoutHashes = (code: string) =>
  code.replace(/(assets\/arrow-)[\w-]{8}(\.svg)/g, '$1[hash]$2');

const findAsset = (output: RollupOutput['output'], originalFileName: string) =>
  output.find(
    (v) =>
      v.type === 'asset' &&
      // `originalFileName` is missing in early Rollup 4 releases, which have
      // the emitted `name` alone (tested in the min-bundler CI job)
      (typeof v.originalFileName === 'string'
        ? v.originalFileName.endsWith(originalFileName)
        : v.name === path.basename(originalFileName)),
  ) as OutputAsset | undefined;

test('converts *.svg?svgUse import into valid React component with svg[use], using defaults', async () => {
  const output = await build(svgFixturePathWithSuffix, {});

  const svgAsset = findAsset(output, svgFixturePath);
  expect(svgAsset?.source).toMatchInlineSnapshot(
    `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--svg-use-color-primary, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="use-href-target"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
  );

  const jsChunk = findEntryChunk(output);
  expect(withoutHashes(jsChunk.code)).toMatchInlineSnapshot(`
    "import { createThemedExternalSvg } from '@svg-use/react';

    const url = new URL('assets/arrow-[hash].svg', import.meta.url).href;
    const id = "use-href-target";
    const viewBox = "0 0 24 24";

    const Component = createThemedExternalSvg({url, id, viewBox});

    export { Component, id, url, viewBox };
    "
  `);
});

test('converts *.svg?svgUse import when imported from JS', async () => {
  const output = await build('__fixtures__/input.js', {});

  const svgAsset = findAsset(output, svgFixturePath);
  expect(svgAsset?.source).toMatchInlineSnapshot(
    `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--svg-use-color-primary, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="use-href-target"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
  );

  const jsChunk = findEntryChunk(output);
  expect(withoutHashes(jsChunk.code)).toMatchInlineSnapshot(`
    "import { createThemedExternalSvg } from '@svg-use/react';

    const url = new URL('assets/arrow-[hash].svg', import.meta.url).href;
    const id = "use-href-target";
    const viewBox = "0 0 24 24";

    const Component = createThemedExternalSvg({url, id, viewBox});

    export { Component as default };
    "
  `);
});

test('converts *.svg?svgUse&noTheme import when imported from JS, without touching the theme', async () => {
  const output = await build('__fixtures__/inputNoTheme.js', {});

  const svgAsset = findAsset(output, svgFixturePath);
  expect(svgAsset?.source).toMatchInlineSnapshot(
    `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="use-href-target"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
  );

  const jsChunk = findEntryChunk(output);
  expect(withoutHashes(jsChunk.code)).toMatchInlineSnapshot(`
    "import { createThemedExternalSvg } from '@svg-use/react';

    const url = new URL('assets/arrow-[hash].svg', import.meta.url).href;
    const id = "use-href-target";
    const viewBox = "0 0 24 24";

    const Component = createThemedExternalSvg({url, id, viewBox});

    export { Component as default };
    "
  `);
});

test('works with the default rollup assetFileNames option', async () => {
  const output = await build(
    svgFixturePathWithSuffix,
    {},
    {
      assetFileNames: 'my-assets/[name]-[hash:10][extname]',
    },
  );

  const svgAsset = findAsset(output, svgFixturePath);
  expect(svgAsset?.fileName).toMatch(
    /^my-assets\/arrow-[a-zA-Z0-9-]{10}\.svg$/,
  );
});

describe('plugin options', () => {
  test('can provide a custom id for the SVG root', async () => {
    const output = await build(svgFixturePathWithSuffix, {
      getSvgIdAttribute: () => 'my-id',
    });

    const svgAsset = findAsset(output, svgFixturePath);
    expect(svgAsset?.source).toMatchInlineSnapshot(
      `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--svg-use-color-primary, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="my-id"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
    );

    const jsChunk = findEntryChunk(output);
    expect(withoutHashes(jsChunk.code)).toMatchInlineSnapshot(`
      "import { createThemedExternalSvg } from '@svg-use/react';

      const url = new URL('assets/arrow-[hash].svg', import.meta.url).href;
      const id = "my-id";
      const viewBox = "0 0 24 24";

      const Component = createThemedExternalSvg({url, id, viewBox});

      export { Component, id, url, viewBox };
      "
    `);
  });

  test('can customise the theme substitution', async () => {
    const output = await build(svgFixturePathWithSuffix, {
      getThemeSubstitutions: ({ fills, strokes }) => {
        if (fills.size > 1 || strokes.size > 1) {
          throw new Error('Only one fill and stroke are supported');
        }
        return {
          fills: new Map(
            Array.from(fills.entries()).map(([k]) => [
              k,
              'var(--color-primary)',
            ]),
          ),
          strokes: new Map(
            Array.from(strokes.entries()).map(([k]) => [
              k,
              'var(--color-primary)',
            ]),
          ),
        };
      },
    });

    const svgAsset = findAsset(output, svgFixturePath);
    expect(svgAsset?.source).toMatchInlineSnapshot(
      `"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right" id="use-href-target"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>"`,
    );
  });

  test('can customise the component factory', async () => {
    const output = await build(svgFixturePathWithSuffix, {
      componentFactory: {
        functionName: 'createMyThemedSvg',
        importFrom: 'my-library/svg',
      },
    });

    const jsChunk = findEntryChunk(output);
    expect(withoutHashes(jsChunk.code)).toMatchInlineSnapshot(`
      "import { createMyThemedSvg } from 'my-library/svg';

      const url = new URL('assets/arrow-[hash].svg', import.meta.url).href;
      const id = "use-href-target";
      const viewBox = "0 0 24 24";

      const Component = createMyThemedSvg({url, id, viewBox});

      export { Component, id, url, viewBox };
      "
    `);
  });
});

describe('import attributes', () => {
  test('converts `with { type: "svg-use" }` imports, same as ?svgUse', async () => {
    const [withQuery, withAttributes] = await Promise.all([
      build('__fixtures__/input.js', {}),
      build('__fixtures__/inputAttributes.js', {}),
    ]);

    expect(findAsset(withAttributes, svgFixturePath)?.source).toEqual(
      findAsset(withQuery, svgFixturePath)?.source,
    );
    expect(findEntryChunk(withAttributes).code).toEqual(
      findEntryChunk(withQuery).code,
    );
  });

  test('converts `with { type: "svg-use", theme: "none" }` imports, same as ?svgUse&noTheme', async () => {
    const [withQuery, withAttributes] = await Promise.all([
      build('__fixtures__/inputNoTheme.js', {}),
      build('__fixtures__/inputAttributesNoTheme.js', {}),
    ]);

    expect(findAsset(withAttributes, svgFixturePath)?.source).toEqual(
      findAsset(withQuery, svgFixturePath)?.source,
    );
    expect(findEntryChunk(withAttributes).code).toEqual(
      findEntryChunk(withQuery).code,
    );
  });

  test('converts dynamic imports with import attributes', async () => {
    const output = await build(
      '__fixtures__/inputAttributesDynamic.js',
      {},
      // Dynamic imports produce multiple chunks
      { dir: 'dist' },
    );

    expect(findAsset(output, svgFixturePath)?.source).toContain(
      'var(--svg-use-color-primary, currentColor)',
    );

    const svgChunk = output.find(
      (v): v is OutputChunk =>
        v.type === 'chunk' && v.facadeModuleId?.endsWith('?svgUse') === true,
    );
    expect(svgChunk?.code).toContain('createThemedExternalSvg');
    // The attributes are consumed by the plugin, and not emitted
    expect(findEntryChunk(output).code).not.toContain('svg-use');
  });

  test('fails on an unsupported theme attribute', async () => {
    await expect(
      build('__fixtures__/inputAttributesInvalidTheme.js', {}),
    ).rejects.toThrow(/Unsupported value for the "theme" import attribute/);
  });

  test('fails when the import is not an SVG', async () => {
    await expect(
      build('__fixtures__/inputAttributesNotSvg.js', {}),
    ).rejects.toThrow(/only supports local \.svg files/);
  });
});
