import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createApp,
  createComponent,
  createVaporApp,
  defineVaporComponent,
  h,
  nextTick,
  ref,
  vaporInteropPlugin,
} from 'vue';

import {
  ThemedExternalSvg,
  createSvgUse,
  createThemedExternalSvg,
  type Config,
} from './index.js';

const iconProps = {
  iconId: 'my-id',
  iconUrl: '/my-icon.svg',
  viewBox: '0 0 24 24',
};

let unmount: (() => void) | undefined;

const mountVapor = (
  component: Parameters<typeof createVaporApp>[0],
  props: Record<string, unknown>,
  config?: Config,
) => {
  const app = createVaporApp(component, props);
  if (config) {
    app.use(createSvgUse(config));
  }
  const root = document.createElement('div');
  document.body.append(root);
  app.mount(root);
  unmount = () => {
    app.unmount();
    root.remove();
  };
  return root;
};

afterEach(() => {
  unmount?.();
  unmount = undefined;
});

describe('Vapor ThemedExternalSvg', () => {
  it('renders an SVG via an id and href, with attributes', () => {
    const root = mountVapor(ThemedExternalSvg, {
      ...iconProps,
      'role': 'img',
      'aria-label': 'Confirm',
      'class': 'icon',
    });

    const svg = root.querySelector('svg')!;
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveAttribute('aria-label', 'Confirm');
    expect(svg).toHaveClass('icon');
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    expect(svg.querySelector('use')).toHaveAttribute(
      'href',
      '/my-icon.svg#my-id',
    );
  });

  it('sets the theme custom properties, over any style attribute', () => {
    const root = mountVapor(ThemedExternalSvg, {
      ...iconProps,
      color: 'red',
      style: { 'width': '24px', '--svg-use-color-primary': 'blue' },
    });

    const svg = root.querySelector('svg')!;
    expect(svg.style.getPropertyValue('width')).toBe('24px');
    expect(svg.style.getPropertyValue('--svg-use-color-primary')).toBe('red');
  });

  it('can rewrite the URL via the config plugin', () => {
    const root = mountVapor(
      ThemedExternalSvg,
      { ...iconProps, iconUrl: 'https://my-cdn.com/my-icon.svg' },
      {
        runtimeChecksEnabled: false,
        rewritePath: (href) => href.replace('my-cdn', 'other'),
      },
    );

    expect(root.querySelector('use')).toHaveAttribute(
      'href',
      'https://other.com/my-icon.svg#my-id',
    );
  });

  it('warns on mismatched origins by default', () => {
    const consoleWarnSpy = vi
      .spyOn(console, 'warn')
      .mockImplementation(() => {});

    mountVapor(ThemedExternalSvg, {
      ...iconProps,
      iconUrl: 'https://my-cdn.com/my-icon.svg',
    });

    expect(consoleWarnSpy).toHaveBeenCalledOnce();
    consoleWarnSpy.mockRestore();
  });
});

describe('Vapor createThemedExternalSvg', () => {
  const Component = createThemedExternalSvg({
    id: 'my-id',
    url: '/my-icon.svg',
    viewBox: '0 0 24 24',
  });

  it('renders the baked-in SVG, with theme props and attributes', () => {
    const root = mountVapor(Component, {
      color: 'red',
      role: 'img',
      class: 'icon',
    });

    const svg = root.querySelector('svg')!;
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveClass('icon');
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    expect(svg.style.getPropertyValue('--svg-use-color-primary')).toBe('red');
    expect(svg.querySelector('use')).toHaveAttribute(
      'href',
      '/my-icon.svg#my-id',
    );
  });

  it('updates when props change', async () => {
    // Root props are not reactive, so change them from a parent component
    const color = ref('red');
    const Parent = defineVaporComponent(() =>
      createComponent(Component, { color: () => color.value }, null, true),
    );
    const root = mountVapor(Parent, {});

    color.value = 'blue';
    await nextTick();

    expect(
      root
        .querySelector('svg')!
        .style.getPropertyValue('--svg-use-color-primary'),
    ).toBe('blue');
  });

  it('renders inside a virtual DOM app, with vaporInteropPlugin', () => {
    const root = document.createElement('div');
    document.body.append(root);
    const app = createApp({
      render: () => h(Component, { color: 'red', role: 'img' }),
    }).use(vaporInteropPlugin);
    app.mount(root);
    unmount = () => {
      app.unmount();
      root.remove();
    };

    const svg = root.querySelector('svg')!;
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg.style.getPropertyValue('--svg-use-color-primary')).toBe('red');
  });
});
