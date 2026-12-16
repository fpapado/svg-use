import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/vue';
import { defineComponent, h, reactive, ref, nextTick } from 'vue';

import {
  ThemedExternalSvg,
  createSvgUse,
  createThemedExternalSvg,
  provideSvgUseConfig,
  type Config,
} from './ThemedExternalSvg.js';

const getUse = () =>
  screen.getByRole('img', { name: 'Confirm' }).querySelector('use');

describe('ThemedExternalSvg', () => {
  it('can render an SVG via an id and href', () => {
    render(ThemedExternalSvg, {
      props: { iconId: 'my-id', iconUrl: '/my-icon.svg', viewBox: '0 0 24 24' },
      attrs: { 'role': 'img', 'aria-label': 'Confirm' },
    });

    const svg = screen.getByRole('img', { name: 'Confirm' });
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    expect(getUse()).toHaveAttribute('href', '/my-icon.svg#my-id');
  });

  it('sets the theme custom properties, merged with other styles', () => {
    render(ThemedExternalSvg, {
      props: {
        iconId: 'my-id',
        iconUrl: '/my-icon.svg',
        viewBox: '0 0 24 24',
        color: 'red',
        colorSecondary: 'green',
      },
      attrs: {
        'role': 'img',
        'aria-label': 'Confirm',
        'class': 'icon',
        'style': { 'width': '24px', '--svg-use-color-primary': 'blue' },
      },
    });

    const svg = screen.getByRole('img', { name: 'Confirm' });
    expect(svg).toHaveClass('icon');
    expect(svg.style.getPropertyValue('width')).toBe('24px');
    // The prop takes precedence over the style attribute
    expect(svg.style.getPropertyValue('--svg-use-color-primary')).toBe('red');
    expect(svg.style.getPropertyValue('--svg-use-color-secondary')).toBe(
      'green',
    );
    expect(svg.style.getPropertyValue('--svg-use-color-tertiary')).toBe('');
  });

  it('exposes the svg element via a template ref', () => {
    const svgRef = ref<InstanceType<typeof ThemedExternalSvg>>();

    render(
      defineComponent({
        setup: () => () =>
          h(ThemedExternalSvg, {
            ref: svgRef,
            iconId: 'my-id',
            iconUrl: '/my-icon.svg',
            viewBox: '0 0 24 24',
          }),
      }),
    );

    expect(svgRef.value?.$el).toBeInstanceOf(SVGSVGElement);
  });
});

describe('createThemedExternalSvg', () => {
  const Component = createThemedExternalSvg({
    id: 'my-id',
    url: '/my-icon.svg',
    viewBox: '0 0 24 24',
  });

  it('can render an SVG via an id and href', () => {
    render(Component, { attrs: { 'role': 'img', 'aria-label': 'Confirm' } });

    expect(screen.getByRole('img', { name: 'Confirm' })).toBeInTheDocument();
    expect(getUse()).toHaveAttribute('href', '/my-icon.svg#my-id');
  });

  it('passes the theme props and attributes through', () => {
    render(Component, {
      props: { color: 'red' },
      attrs: { 'role': 'img', 'aria-label': 'Confirm', 'class': 'icon' },
    });

    const svg = screen.getByRole('img', { name: 'Confirm' });
    expect(svg).toHaveClass('icon');
    expect(svg.style.getPropertyValue('--svg-use-color-primary')).toBe('red');
  });

  it('updates when props change', async () => {
    const result = render(Component, {
      props: { color: 'red' },
      attrs: { 'role': 'img', 'aria-label': 'Confirm' },
    });

    await result.rerender({ color: 'blue' });

    expect(
      screen
        .getByRole('img', { name: 'Confirm' })
        .style.getPropertyValue('--svg-use-color-primary'),
    ).toBe('blue');
  });
});

describe('config', () => {
  const crossOriginProps = {
    iconId: 'my-id',
    iconUrl: 'https://my-cdn.com/my-icon.svg',
    viewBox: '0 0 24 24',
  };
  const attrs = { 'role': 'img', 'aria-label': 'Confirm' };

  it('warns on mismatched origins by default', () => {
    const consoleWarnSpy = vi
      .spyOn(console, 'warn')
      .mockImplementation(() => {});

    render(ThemedExternalSvg, { props: crossOriginProps, attrs });

    expect(consoleWarnSpy).toHaveBeenCalledExactlyOnceWith(
      'The SVG you are trying to load is on the https://my-cdn.com origin, but the current site is http://localhost:3000. SVG use[href] only works with same-origin URLs, and there is no mechanism to make them available cross-origin. Your options are to either self-host the SVG under your own origin, or to set up a proxy.',
    );

    consoleWarnSpy.mockRestore();
  });

  it('can disable runtime checks via the plugin', () => {
    const consoleWarnSpy = vi
      .spyOn(console, 'warn')
      .mockImplementation(() => {});

    render(ThemedExternalSvg, {
      props: crossOriginProps,
      attrs,
      global: { plugins: [createSvgUse({ runtimeChecksEnabled: false })] },
    });

    expect(consoleWarnSpy).not.toHaveBeenCalled();

    consoleWarnSpy.mockRestore();
  });

  it('can rewrite the URL for an SVG', () => {
    const rewritePath = vi.fn<NonNullable<Config['rewritePath']>>(
      (pathOrHref) => {
        const url = URL.parse(pathOrHref);

        if (!url) {
          return pathOrHref;
        }

        return new URL('svg-proxy' + url.pathname, 'https://example.com').href;
      },
    );

    render(ThemedExternalSvg, {
      props: crossOriginProps,
      attrs,
      global: {
        plugins: [createSvgUse({ rewritePath, runtimeChecksEnabled: false })],
      },
    });

    expect(rewritePath).toHaveBeenCalledExactlyOnceWith(
      'https://my-cdn.com/my-icon.svg',
    );
    expect(getUse()).toHaveAttribute(
      'href',
      'https://example.com/svg-proxy/my-icon.svg#my-id',
    );
  });

  it('can provide config to a subtree, and react to its changes', async () => {
    const config = reactive<Config>({ runtimeChecksEnabled: false });

    render(
      defineComponent({
        setup() {
          provideSvgUseConfig(config);
          return () => h(ThemedExternalSvg, { ...crossOriginProps, ...attrs });
        },
      }),
    );

    expect(getUse()).toHaveAttribute(
      'href',
      'https://my-cdn.com/my-icon.svg#my-id',
    );

    config.rewritePath = (pathOrHref) => pathOrHref.replace('my-cdn', 'other');
    await nextTick();

    expect(getUse()).toHaveAttribute(
      'href',
      'https://other.com/my-icon.svg#my-id',
    );
  });
});
