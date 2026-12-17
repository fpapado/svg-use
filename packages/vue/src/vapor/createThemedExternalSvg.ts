import { createComponent, defineComponent, defineVaporComponent, h } from 'vue';
import { ThemedExternalSvg } from './component.js';
import type { FactoryProps } from '../createThemedExternalSvg.js';
import type { ThemeProps } from '../props.js';

const createClientComponent = ({ url, id, viewBox }: FactoryProps) =>
  defineVaporComponent(
    (props: ThemeProps, { attrs }) =>
      createComponent(
        ThemedExternalSvg,
        {
          iconUrl: () => url,
          iconId: () => id,
          viewBox: () => viewBox,
          color: () => props.color,
          colorSecondary: () => props.colorSecondary,
          colorTertiary: () => props.colorTertiary,
          // Other attributes, such as `role` and `class`
          $: [() => attrs],
        },
        null,
        true,
      ),
    {
      name: 'ThemedExternalSvg',
      props: ['color', 'colorSecondary', 'colorTertiary'],
      // Passed on explicitly above
      inheritAttrs: false,
    },
  );

// On the server, components render to strings, and Vapor's DOM functions
// (createComponent etc.) are not available. The SFC is compiled for SSR, and
// renders the same HTML as on the client, so that the client can hydrate it.
// The wrapper itself adds no markup, so a render function is enough.
const createServerComponent = ({ url, id, viewBox }: FactoryProps) =>
  defineComponent({
    name: 'ThemedExternalSvg',
    props: {
      color: String,
      colorSecondary: String,
      colorTertiary: String,
    },
    setup: (props) => () =>
      h(ThemedExternalSvg, { ...props, iconUrl: url, iconId: id, viewBox }),
  });

/**
 * The Vapor mode counterpart of `createThemedExternalSvg`: a component factory
 * for a specific Vapor {@link ThemedExternalSvg}, which bakes in its url, id
 * and viewBox.
 *
 * Vapor mode does not support render functions, so this creates the component
 * with `createComponent`, the same call that compiled Vapor templates make.
 * Props are passed as getters, so that they stay reactive.
 *
 * @category Primary exports
 */
export const createThemedExternalSvg = (
  factoryProps: FactoryProps,
): ReturnType<typeof createClientComponent> =>
  // Replaced at build time, so each build only has one branch
  import.meta.env.SSR
    ? (createServerComponent(factoryProps) as unknown as ReturnType<
        typeof createClientComponent
      >)
    : createClientComponent(factoryProps);

/**
 * The component returned by the Vapor {@link createThemedExternalSvg}.
 */
export type ThemedExternalSvgComponent = ReturnType<
  typeof createThemedExternalSvg
>;
