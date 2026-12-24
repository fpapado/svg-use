# `@svg-use/vue`

A component for using the output of `@svg-use/core` in Vue 3, with the default
theme config. Also includes utilities for creating your own wrappers.

## Quick start

```shell
pnpm add @svg-use/vue
```

### Configure your bundler

The bundler plugins generate React components by default. Point their
`componentFactory` option at this package instead. For example, with
`@svg-use/vite`:

```ts
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import svgUse from '@svg-use/vite';

export default defineConfig({
  plugins: [
    vue(),
    svgUse({
      componentFactory: {
        functionName: 'createThemedExternalSvg',
        importFrom: '@svg-use/vue',
      },
    }),
  ],
});
```

The same `componentFactory` option exists for `@svg-use/webpack` and
`@svg-use/rollup`.

### Configure TypeScript

The built-in `@svg-use/vite/client` types assume React components. Declare the
Vue types instead, in a `.d.ts` file such as `src/env.d.ts`:

```ts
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
```

For imports with the `type: 'svg-use'` import attribute, declare the module with
the attribute. That needs TypeScript 7.1+, and so Vue's TypeScript
[content mapper](https://www.npmjs.com/package/@vue/content-mapper) to check
`.vue` files: vue-tsc runs on the TypeScript 6 API, which cannot parse it.

```ts
declare module '*.svg' with { type: 'svg-use' } {
  export const url: string;
  export const id: string;
  export const viewBox: string;
  export const Component: import('@svg-use/vue').ThemedExternalSvgComponent;
}
```

[examples/vite-vue](/examples/vite-vue/src/env.d.ts) does this. With vue-tsc,
merge the same exports into `declare module '*.svg' { ... }` instead; TypeScript
then also allows these named imports without the attribute.

### Use it in your components

```vue
<script setup lang="ts">
import { createThemedExternalSvg, ThemedExternalSvg } from '@svg-use/vue';
import {
  Component as Arrow,
  id,
  url,
  viewBox,
} from './arrow.svg' with { type: 'svg-use' };

// Or, with {url, id, viewBox} from any other source
const MyIcon = createThemedExternalSvg({ url, id, viewBox });
</script>

<template>
  <Arrow color="green" />
  <MyIcon color="purple" role="img" aria-label="Next" />
  <ThemedExternalSvg
    color="blue"
    :icon-url="url"
    :icon-id="id"
    :view-box="viewBox"
  />
</template>
```

The `color`, `color-secondary` and `color-tertiary` props set the theme's custom
properties. Other attributes, such as `role`, `aria-label`, `class` and `style`,
are passed to the `svg` element. A template ref on the component exposes the
`svg` element as `$el`.

### Optional: Configure at runtime

In your application entry, you can pass config via a plugin:

```ts
import { createApp } from 'vue';
import { createSvgUse } from '@svg-use/vue';
import App from './App.vue';

createApp(App)
  .use(
    createSvgUse({
      // Add any config options here
      rewritePath: (pathOrHref) => pathOrHref,
      runtimeChecksEnabled: import.meta.env.DEV,
    }),
  )
  .mount('#app');
```

To configure only part of the application, call `provideSvgUseConfig(config)` in
a component's `setup`. Pass a `reactive` object to change the config at runtime.

## Server-side rendering

The components render on the server, and hydrate in the browser with
`createSSRApp`.

## Worked example

[Consult examples/vite-vue for a worked example](/examples/vite-vue/).

## API Reference

[Find the full API reference](./api-docs/README.md)
