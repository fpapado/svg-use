import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSSRApp, createVaporSSRApp, h } from 'vue';

import * as main from './index.js';
import * as vapor from './vapor/index.js';
import { factoryProps, serverHtml } from './test/ssrFixtures.js';

const rootProps = { 'color': 'red', 'role': 'img', 'aria-label': 'My icon' };

let unmount: (() => void) | undefined;

afterEach(() => {
  unmount?.();
  unmount = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const hydrate = (
  createApp: () => { mount: (el: Element) => unknown; unmount: () => void },
) => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const root = document.createElement('div');
  root.innerHTML = serverHtml;
  document.body.append(root);
  const serverSvg = root.querySelector('svg');

  const app = createApp();
  app.mount(root);
  unmount = () => app.unmount();

  return { root, serverSvg, warn };
};

describe('hydration of the server-rendered HTML', () => {
  it('hydrates the main entry without mismatches', () => {
    const Icon = main.createThemedExternalSvg(factoryProps);
    const { root, serverSvg, warn } = hydrate(() =>
      createSSRApp({ render: () => h(Icon, rootProps) }),
    );

    expect(warn).not.toHaveBeenCalled();
    // Hydration reuses the server's element, rather than replacing it
    expect(root.querySelector('svg')).toBe(serverSvg);
  });

  it('hydrates the Vapor entry without mismatches', () => {
    const Icon = vapor.createThemedExternalSvg(factoryProps);
    const { root, serverSvg, warn } = hydrate(() =>
      createVaporSSRApp(Icon, rootProps),
    );

    expect(warn).not.toHaveBeenCalled();
    expect(root.querySelector('svg')).toBe(serverSvg);
    expect(root.innerHTML).toBe(serverHtml);
  });
});
