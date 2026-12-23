import { createComponent, defineVaporComponent } from 'vue';
import { ThemedExternalSvg } from './component.js';
import type { FactoryProps } from '../createThemedExternalSvg.js';
import type { ThemeProps } from '../props.js';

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
export const createThemedExternalSvg = ({ url, id, viewBox }: FactoryProps) =>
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

/**
 * The component returned by the Vapor {@link createThemedExternalSvg}.
 */
export type ThemedExternalSvgComponent = ReturnType<
  typeof createThemedExternalSvg
>;
