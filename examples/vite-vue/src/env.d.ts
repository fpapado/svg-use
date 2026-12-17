/// <reference types="vite/client" />

/**
 * Types for svg-use imports with the Vue component factory, such as
 * `import { Component } from './arrow.svg' with { type: 'svg-use' }`.
 *
 * `@svg-use/vite/client-import-attributes` declares the same module, but with
 * a React component, so this declares it for Vue instead.
 */
declare module '*.svg' with { type: 'svg-use' } {
  export const url: string;
  export const id: string;
  export const viewBox: string;
  export const Component: import('@svg-use/vue').ThemedExternalSvgComponent;
}
