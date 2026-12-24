# `@svg-use/vite`

A vite plugin, for using SVG images via `use[href]` references. A thin wrapper
around [@svg-use/rollup](../rollup/README.md), augmented to work with Vite's dev
server.

## Quick start

First, install the plugin, and the default React wrapper:

```shell
pnpm add --save-dev @svg-use/vite
pnpm add @svg-use/react
```

### Configure Vite

In your Vite config file (`vite.config.js` or equivalent):

```ts
import { defineConfig } from 'vite';
import svgUse from '@svg-use/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [svgUse()],
  build: {
    assetsInlineLimit: (filePath) => {
      // Do not inline SVG images as base64, because base64 is not a valid target for
      // `use[href]`. If you can think of a more narrow check (such that it
      // only targets assets relevant to `@svg-use`), do let us know!
      return !filePath.endsWith('.svg');
    },
  },
});
```

### Optional: Configure TypeScript

If you are using TypeScript, you can get types for the default config by adding
the following in a `.d.ts` file in your project. For example, you can include
this in `src/client.d.ts`, or any other applicable place.

```ts
/// <reference types="@svg-use/vite/client" />
```

#### Overriding default types

If you wish to override the default types, add a separate `.d.ts` file with your
types. Then, reference that file in `client.d.ts`, prior to the built-in types

For example, suppose you have changed the signature of the factory function.
Specify your own definitions, such as `svg-use-overrides.d.ts`:

```ts
declare module '*.svg' {
  export const Component: ReturnType<
    typeof import('./path/to/my/factory').myFactoryName
  >;
}
```

In `client.d.ts`:

```ts
/// <reference types="./svg-use-overrides.d.ts" />
/// <reference types="@svg-use/vite/client" />
```

### Use it in your components

Opt an SVG import into svg-use with the `type: 'svg-use'`
[import attribute](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with).
Add `theme: 'none'` to skip the theme substitutions, for example for SVGs with
multiple colours, such as country flags:

```tsx
import { Component as Arrow } from './arrow.svg' with { type: 'svg-use' };
import { Component as ArrowNoTheme } from './arrow.svg' with {
  type: 'svg-use',
  theme: 'none',
};

const MyComponent = () => (
  <div>
    <Arrow color="currentColor" />
    <ArrowNoTheme />
  </div>
);

// Dynamic imports work too
const loadArrow = () => import('./arrow.svg', { with: { type: 'svg-use' } });
```

Any other value for `theme` fails the build. Imports of SVGs without the
attributes (or the [fallback query](#fallback-the-svguse-query)) are left to
your other plugins and loaders.

You can also create your own SVG `use[href]` wrappers, using the other named
exports. This is how the default Component factory works under the hood:

```tsx
import { url, id } from './arrow.svg' with { type: 'svg-use' };
import { createThemedExternalSvg } from '@svg-use/react';

export const Arrow = createThemedExternalSvg({ url, id });
```

#### Requirements

- **Vite 6.0.0** or later (Vite 6, 7 and 8 are supported, in dev and in builds).
  Vite does not pass import attributes to plugins consistently, so the plugin
  rewrites them to the equivalent query after Vite has compiled TypeScript and
  JSX, before Vite resolves the imports.
- Dynamic imports must use a literal options object, such as
  `import('./arrow.svg', { with: { type: 'svg-use' } })`.

#### TypeScript

Typing imports by their attributes requires **TypeScript 7.1** or later. Add the
separate declarations next to the default ones, in `src/client.d.ts`:

```ts
/// <reference types="@svg-use/vite/client" />
/// <reference types="@svg-use/vite/client-import-attributes" />
```

They are kept apart from `@svg-use/vite/client`, because earlier versions of
TypeScript cannot parse them. TypeScript also needs a `module` setting that
supports import attributes, such as `esnext`, `nodenext` or `preserve`. If you
use Prettier, add `**/client-import-attributes.d.ts` (or your own declarations
with import attributes) to `.prettierignore`, since Prettier cannot parse them
yet.

### Fallback: the `?svgUse` query

If your toolchain does not support import attributes yet (see the
[requirements](#requirements), and TypeScript before 7.1), use a query instead.
`?svgUse` is equivalent to `with { type: 'svg-use' }`, and `?svgUse&noTheme` to
`with { type: 'svg-use', theme: 'none' }`:

```tsx
import { Component as Arrow } from './arrow.svg?svgUse';
import { Component as ArrowNoTheme } from './arrow.svg?svgUse&noTheme';
```

The types for the query come from `@svg-use/vite/client`, and work with any
version of TypeScript.

## Worked example

[Consult examples/vite-react for a worked example](/examples/vite-react/). You
can use this as a playground for understanding the transformations, as well as
the different moving parts, isolated from your own application's configuration.

For Vue, [consult examples/vite-vue](/examples/vite-vue/), which uses
[@svg-use/vue](/packages/vue/) as the `componentFactory`.

## Options

### getSvgIdAttribute?

> `optional` **getSvgIdAttribute**:
> `(info: {filename?: string; existingId?: string;}) => string`;

Specifies an id for the referenced `<svg>`, set as the `id` attribute on the
root. An id is required in order for use[href] to work. A default is provided if
this is not defined.

### Options shared with `@svg-use/core`

- [`getThemeSubstitutions`](/packages/core/api-docs/type-aliases/TransformOptions.md#getthemesubstitutions)
- [`componentFactory`](/packages/core/api-docs/interfaces/ModuleFactoryOptions.md#componentfactory)
