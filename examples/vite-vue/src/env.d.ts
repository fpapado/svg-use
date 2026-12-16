/// <reference types="vite/client" />

/**
 * Types for svg-use imports with the Vue component factory, such as
 * `import { Component } from './arrow.svg' with { type: 'svg-use' }`.
 *
 * `@svg-use/vite/client-import-attributes` declares these with
 * `declare module '*.svg' with { type: 'svg-use' }`, which needs TypeScript
 * 7.1. vue-tsc runs on the TypeScript 6 API, which cannot parse that, so this
 * merges the exports into the plain `*.svg` module instead. The catch is that
 * TypeScript allows these named imports without the import attribute too.
 */
declare module '*.svg' {
  export const url: string;
  export const id: string;
  export const viewBox: string;
  export const Component: import('@svg-use/vue').ThemedExternalSvgComponent;
}
