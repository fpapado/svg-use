import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSSRApp, h } from 'vue';

import { createThemedExternalSvg } from './index.js';
import { factoryProps, serverHtml } from './test/ssrFixtures.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('hydration', () => {
  it('hydrates the server-rendered HTML without mismatches', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const root = document.createElement('div');
    root.innerHTML = serverHtml;
    document.body.append(root);
    const serverSvg = root.querySelector('svg');

    const Icon = createThemedExternalSvg(factoryProps);
    const app = createSSRApp({
      render: () =>
        h(Icon, { 'color': 'red', 'role': 'img', 'aria-label': 'My icon' }),
    });
    app.mount(root);

    expect(warn).not.toHaveBeenCalled();
    // Hydration reuses the server's element, rather than replacing it
    expect(root.querySelector('svg')).toBe(serverSvg);
    app.unmount();
  });
});
