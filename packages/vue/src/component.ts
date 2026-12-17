import type { DefineComponent } from 'vue';
import Component from './ThemedExternalSvg.vue';
import type { ThemedExternalSvgProps } from './props.js';

/**
 * The main Vue component, which wires up `svg > use[href]`, as well as the
 * default theme (custom properties) from `@svg-use/core`. Accepts props for
 * setting the color. Any other attributes (`role`, `aria-label`, `class`,
 * `style` etc.) are passed to the `svg` element.
 *
 * Typed explicitly, so that the published types do not import the `.vue`
 * file, which only resolves in bundlers. This is the only module that imports
 * it.
 *
 * @category Primary exports
 */
export const ThemedExternalSvg =
  // The inferred type also types fallthrough attributes, which
  // DefineComponent does not, so they do not overlap enough for a plain cast
  Component as unknown as DefineComponent<ThemedExternalSvgProps>;
