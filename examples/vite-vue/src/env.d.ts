/// <reference types="vite/client" />

/**
 * Types for svg-use modules, with the Vue component factory. These replace
 * `@svg-use/vite/client`, which assumes the default (React) factory.
 */
declare module '*?svgUse' {
  export const url: string;
  export const id: string;
  export const viewBox: string;
  export const Component: import('@svg-use/vue').ThemedExternalSvgComponent;
}

declare module '*?svgUse&noTheme' {
  export const url: string;
  export const id: string;
  export const viewBox: string;
  export const Component: import('@svg-use/vue').ThemedExternalSvgComponent;
}
