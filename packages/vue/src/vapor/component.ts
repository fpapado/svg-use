import type { DefineVaporComponent } from 'vue';
import Component from './ThemedExternalSvg.vue';
import type { ThemedExternalSvgProps } from '../props.js';

/**
 * The Vapor mode counterpart of `ThemedExternalSvg`.
 *
 * Typed explicitly, so that the published types do not import the `.vue`
 * file, which only resolves in bundlers. This is the only module that imports
 * it.
 *
 * @category Primary exports
 */
export const ThemedExternalSvg =
  // The props type is the third parameter; the first two describe runtime
  // props options, which the SFC compiler generates
  Component as DefineVaporComponent<{}, string, ThemedExternalSvgProps>;
