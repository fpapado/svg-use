/**
 * Runs the plugin through Vite itself, in a build and in the dev server. Runs
 * against the Vite version installed in this package; the min-bundler CI job
 * also runs it against the oldest supported Vite majors.
 */
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import {
  build,
  createServer,
  version,
  type Rollup,
  type ViteDevServer,
} from 'vite';
import path from 'node:path';
import svgUse from '../index.js';

const root = path.join(import.meta.dirname, '__fixtures__');
const themed = 'var(--svg-use-color-primary, currentColor)';

describe(`Vite ${version} build`, () => {
  let output: Rollup.RollupOutput['output'];

  beforeAll(async () => {
    const result = await build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [svgUse()],
      build: {
        write: false,
        // Vite 8 renames this to `rolldownOptions`, but still accepts it
        rollupOptions: {
          input: path.join(root, 'main.js'),
          // Keep the exports (and so, the dynamic import), as in a library
          preserveEntrySignatures: 'strict',
          // Added by the plugin, but not resolvable from the fixtures
          external: ['@svg-use/react'],
        },
      },
    });
    output = (
      Array.isArray(result) ? result[0] : (result as Rollup.RollupOutput)
    ).output;
  }, 30_000);

  test('emits the themed and unthemed SVG assets', () => {
    const svgs = output
      .filter(
        (v): v is Rollup.OutputAsset =>
          v.type === 'asset' && v.fileName.endsWith('.svg'),
      )
      .map((v) => String(v.source));

    expect(svgs).toHaveLength(2);
    expect(svgs.filter((svg) => svg.includes(themed))).toHaveLength(1);
    expect(svgs.every((svg) => svg.includes('id="use-href-target"'))).toBe(
      true,
    );
  });

  test('turns static and dynamic imports into components', () => {
    const code = output
      .filter((v): v is Rollup.OutputChunk => v.type === 'chunk')
      .map((v) => v.code)
      .join('\n');

    expect(code).toContain('createThemedExternalSvg');
    // The attributes are consumed, and not left for the browser
    expect(code).not.toMatch(/type:\s*['"]svg-use/);
  });
});

describe(`Vite ${version} dev server`, () => {
  let server: ViteDevServer;

  beforeAll(async () => {
    server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [svgUse()],
      server: { middlewareMode: true, hmr: false, ws: false },
      optimizeDeps: { noDiscovery: true, include: [] },
    });
  }, 30_000);

  afterAll(async () => {
    await server?.close();
  });

  test('rewrites import attributes to the svg-use query', async () => {
    const result = await server.transformRequest('/main.js');

    expect(result?.code).toMatch(/arrow\.svg\?(import&)?svgUse['"]/);
    expect(result?.code).toMatch(/arrow\.svg\?(import&)?svgUse&noTheme['"]/);
    expect(result?.code).not.toMatch(/arrow\.svg['"]\s*,?\s*\{\s*with/);
  });

  test('serves the svg-use module, pointing to the in-memory asset', async () => {
    // Vite only serves modules that it has seen imported
    await server.transformRequest('/main.js');
    const result = await server.transformRequest('/arrow.svg?svgUse');

    expect(result?.code).toContain('createThemedExternalSvg');
    expect(result?.code).toContain('/@svg-use/');
  });
});
