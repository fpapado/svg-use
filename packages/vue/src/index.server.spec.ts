// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { createSvgUse, createThemedExternalSvg } from './index.js';
import { factoryProps, serverHtml } from './test/ssrFixtures.js';

describe('server rendering', () => {
  it('renders the svg to a string', async () => {
    const Icon = createThemedExternalSvg(factoryProps);
    const app = createSSRApp({
      render: () =>
        h(Icon, { 'color': 'red', 'role': 'img', 'aria-label': 'My icon' }),
    });

    expect(await renderToString(app)).toBe(serverHtml);
  });

  it('rewrites the url with the provided config', async () => {
    const Icon = createThemedExternalSvg(factoryProps);
    const app = createSSRApp({ render: () => h(Icon) }).use(
      createSvgUse({ rewritePath: (url) => `/cdn${url}` }),
    );

    expect(await renderToString(app)).toContain(
      'href="/cdn/my-icon.svg#my-id"',
    );
  });
});
