/**
 * Canary for Vite's handling of import attributes in the dev server.
 *
 * `rewriteImportAttributes` exists because Vite's dev server does not pass
 * import attributes to `resolveId`, and strips static `with` clauses. If this
 * test fails, Vite has changed that behaviour: check whether the rewrite can be
 * dropped in favour of `@svg-use/rollup`'s `resolveId` handling (see the
 * comment in `rewriteImportAttributes.ts`), then update this test.
 *
 * It runs against the Vite version installed in this package (the `vite`
 * catalog entry); bump it there to check newer releases.
 */
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createServer, version, type Plugin, type ViteDevServer } from 'vite';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

let root: string;
let server: ViteDevServer;
const received: Array<{ source: string; attributes: unknown }> = [];

/** Records what plugins receive, without our rewrite in the pipeline */
const probe: Plugin = {
  name: 'svg-use-canary-probe',
  enforce: 'pre',
  resolveId(source, _importer, options) {
    if (source.includes('icon.svg')) {
      received.push({ source, attributes: options.attributes });
    }
    return null;
  },
};

beforeAll(async () => {
  // realpath, because Vite resolves symlinks (e.g. /var -> /private/var on macOS)
  root = await fs.realpath(
    await fs.mkdtemp(path.join(os.tmpdir(), 'svg-use-vite-canary-')),
  );
  await fs.writeFile(
    path.join(root, 'icon.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>',
  );
  await fs.writeFile(
    path.join(root, 'main.js'),
    [
      `import { url } from './icon.svg' with { type: 'svg-use' };`,
      `export const lazy = () => import('./icon.svg', { with: { type: 'svg-use' } });`,
      `console.log(url);`,
    ].join('\n'),
  );

  server = await createServer({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [probe],
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

afterAll(async () => {
  await server?.close();
  if (root) {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test(`Vite ${version} dev server still drops import attributes (rewriteImportAttributes is still needed)`, async () => {
  const result = await server.transformRequest('/main.js');

  // Both the static and the dynamic import were resolved...
  expect(received.map((r) => r.source)).toEqual(['./icon.svg', './icon.svg']);
  // ...but without their attributes
  expect(received.map((r) => r.attributes)).toEqual([{}, {}]);
  // ...and the static `with` clause is removed from the served module
  expect(result?.code).not.toMatch(/from\s+"[^"]*icon\.svg[^"]*"\s+with/);
}, 30_000);
