/**
 * The server build's version of `index.ts`, with the same exports. Only the
 * component factory differs; see `createThemedExternalSvg.server.ts`.
 *
 * Vapor mode versions of the `@svg-use/vue` components. Requires Vue 3.6+.
 *
 * Vapor mode components render without the virtual DOM. Use them in apps
 * created with `createVaporApp`, or alongside virtual DOM components with
 * `vaporInteropPlugin`.
 *
 * @internal
 */
export {
  configKey,
  createSvgUse,
  provideSvgUseConfig,
  type Config,
} from '../config.js';
export type { FactoryProps } from '../createThemedExternalSvg.js';
export type { ThemeProps, ThemedExternalSvgProps } from '../props.js';
export { createThemedExternalSvg } from './createThemedExternalSvg.server.js';
export type { ThemedExternalSvgComponent } from './createThemedExternalSvg.js';
export { ThemedExternalSvg } from './component.js';
