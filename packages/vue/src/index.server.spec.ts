// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

import * as main from './index.js';
// The server build uses index.server.ts in place of index.ts
import * as vapor from './vapor/index.server.js';
import { factoryProps, serverHtml } from './test/ssrFixtures.js';

describe.each([
  ['main', main],
  ['Vapor', vapor],
])('%s entry, server rendering', (_name, entry) => {
  it('renders the svg to a string', async () => {
    const Icon = entry.createThemedExternalSvg(factoryProps);
    const app = createSSRApp({
      render: () =>
        h(Icon, { 'color': 'red', 'role': 'img', 'aria-label': 'My icon' }),
    });

    expect(await renderToString(app)).toBe(serverHtml);
  });

  it('rewrites the url with the provided config', async () => {
    const Icon = entry.createThemedExternalSvg(factoryProps);
    const app = createSSRApp({ render: () => h(Icon) }).use(
      entry.createSvgUse({ rewritePath: (url) => `/cdn${url}` }),
    );

    expect(await renderToString(app)).toContain(
      'href="/cdn/my-icon.svg#my-id"',
    );
  });
});
