/**
 * @categoryDescription Primary exports
 *
 * These are the main exports of this package. You would typically use these
 * when creating SVGs with the default theme configuration.
 *
 * @packageDocumentation
 */
export {
  configKey,
  createSvgUse,
  provideSvgUseConfig,
  type Config,
} from './config.js';
export * from './createThemedExternalSvg.js';
export type { ThemeProps, ThemedExternalSvgProps } from './props.js';
export { ThemedExternalSvg } from './component.js';
