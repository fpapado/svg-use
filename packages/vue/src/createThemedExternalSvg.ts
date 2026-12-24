import { defineComponent, h } from 'vue';
import { ThemedExternalSvg } from './component.js';

export type FactoryProps = { url: string; id: string; viewBox: string };

/**
 * A component factory for a specific {@link ThemedExternalSvg}, which bakes in
 * its url, id and viewBox. Useful for module organisation, and as a target for
 * `@svg-use/core`'s `createJsModule` factory function.
 *
 * This cannot be an SFC: an SFC defines one component, while this creates a
 * new one for each SVG at runtime, so it uses a render function.
 *
 * @category Primary exports
 */
export const createThemedExternalSvg = ({ url, id, viewBox }: FactoryProps) =>
  defineComponent({
    name: 'ThemedExternalSvg',
    props: {
      color: String,
      colorSecondary: String,
      colorTertiary: String,
    },
    // Other attributes fall through to ThemedExternalSvg
    setup: (props) => () =>
      h(ThemedExternalSvg, { ...props, iconUrl: url, iconId: id, viewBox }),
  });

/**
 * The component returned by {@link createThemedExternalSvg}.
 */
export type ThemedExternalSvgComponent = ReturnType<
  typeof createThemedExternalSvg
>;
