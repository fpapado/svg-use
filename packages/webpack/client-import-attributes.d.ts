/**
 * Ambient declarations for svg-use import attributes, for the webpack plugin.
 *
 * Requires TypeScript 7.1 or later. Kept apart from `client.d.ts`, because
 * earlier versions of TypeScript cannot parse import attributes in ambient
 * module declarations.
 *
 * @example
 * ```ts
 * import { Component } from './arrow.svg' with { type: 'svg-use' };
 * import { Component as Flag } from './flag.svg' with { type: 'svg-use', theme: 'none' };
 * ```
 */
declare module '*.svg' with { type: 'svg-use' } {
  export const url: string;
  export const id: string;
  export const viewBox: string;

  /**
   * A ready-to-use react component, that references the SVG.
   *
   * This assumes the default factory function. Feel free to override this in
   * your own module declaration, if using a different factory.
   */
  export const Component: import('@svg-use/react').ThemedExternalSvgComponent;
}
