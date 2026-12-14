# `@svg-use/webpack`

A webpack loader, for using SVG images via `use[href]` references. A thin
wrapper around [@svg-use/core](../core/README.md).

## Quick start

First, install the plugin, and the default React wrapper:

```shell
pnpm add --save-dev @svg-use/webpack
pnpm add @svg-use/react
```

### Configure webpack

In your webpack config file (typically `webpack.config.js`):

```ts
const svgUseOptions = {
  // Customise to your heart's content
  svgAssetFilename: 'svgAssets/[name]-[contenthash].[ext]',
};

const config = {
  module: {
    rules: [
      {
        // Match imports such as
        // `import { Component } from './arrow.svg' with { type: 'svg-use' }`,
        // making them compatible with `svg > use[href]`. Emit a transformed
        // SVG asset, and return a JS module with all the relevant information.
        test: /\.svg$/i,
        with: { type: 'svg-use' },
        // webpack applies every matching rule, so the alternatives go in a
        // single `oneOf`
        oneOf: [
          {
            // Assets without a theme, such as country flags. Imported
            // `with { type: 'svg-use', theme: 'none' }`
            with: { theme: 'none' },
            type: 'javascript/auto',
            use: [
              {
                loader: '@svg-use/webpack',
                options: { ...svgUseOptions, getThemeSubstitutions: null },
              },
            ],
          },
          {
            type: 'javascript/auto',
            use: [{ loader: '@svg-use/webpack', options: svgUseOptions }],
          },
        ],
      },
    ],
  },
};
```

If you also have a catch-all rule for SVGs (such as `type: 'asset/resource'`),
make it the last alternative in the same `oneOf`, otherwise its `type` wins.

### Optional: Configure TypeScript

If you are using TypeScript, you can get types for the default config by adding
the following in a `.d.ts` file in your project. For example, you can include
this in `src/client.d.ts`, or any other applicable place.

```ts
/// <reference types="@svg-use/webpack/client" />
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
/// <reference types="@svg-use/webpack/client" />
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

- **webpack 5.92.0** or later, which added the
  [`Rule.with`](https://webpack.js.org/configuration/module/#rulewith)
  condition. Earlier versions reject the configuration above.
- Your JS/TS loader must keep the import attributes in its output. For
  `swc-loader`, set `jsc.experimental.keepImportAttributes: true`; swc removes
  them by default, and the SVG then fails to parse as JS.

#### TypeScript

Typing imports by their attributes requires **TypeScript 7.1** or later. Add the
separate declarations next to the default ones, in `src/client.d.ts`:

```ts
/// <reference types="@svg-use/webpack/client" />
/// <reference types="@svg-use/webpack/client-import-attributes" />
```

They are kept apart from `@svg-use/webpack/client`, because earlier versions of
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

The types for the query come from `@svg-use/webpack/client`, and work with any
version of TypeScript.

Match the query with `resourceQuery`, in place of (or next to) the `with` rule
above:

```ts
{
  module: {
    rules: [
      {
        // Match assets such as `arrow.svg?svgUse`, making them compatible with
        // `svg > use[href]`. Emit a transformed SVG asset, and return a JS
        // module with all the relevant information.
        test: /\.svg$/i,
        resourceQuery: /svgUse/i,
        oneOf: [
          {
            // Assets without a theme, such as country flags. Referenced as
            // `icon.svg?svgUse&noTheme`
            //
            // Note: Instead of this rule, you could decide to load these SVGs
            // as 'asset/resource', in order to use their URL string in img[src]
            test: /\.svg$/i,
            resourceQuery: /noTheme/i,
            type: 'javascript/auto',
            use: [
              {
                loader: '@svg-use/webpack',
                options: {
                  getThemeSubstitutions: null, // no theme for these ones
                  // Customise to your heart's content
                  svgAssetFilename: 'svgAssets/[name]-[contenthash].[ext]',
                },
              },
            ],
          },
          {
            type: 'javascript/auto',
            use: [
              {
                loader: '@svg-use/webpack',
                options: {
                  // Customise to your heart's content
                  svgAssetFilename: 'svgAssets/[name]-[contenthash].[ext]',
                },
              },
            ],
          },
        ],
      },
    ];
  }
}
```

## Worked example

[Consult examples/webpack-react for a worked example.](/examples/webpack-react/)
You can use this as a playground for understanding the transformations, as well
as the different moving parts, isolated from your own application's
configuration.

## Options

### svgAssetFilename?

> `optional` **svgAssetFilename**: `string`

Default: `[name]-[contenthash].[ext]`

The output filename for the transformed SVG asset. Often useful if you are
placing your assets under a specific path, for example to facilitate caching.

Uses the same syntax/replacements as
[webpack's native `assetModuleFilename`](https://webpack.js.org/configuration/output/#outputassetmodulefilename).

### getSvgIdAttribute?

> `optional` **getSvgIdAttribute**:
> `(info: {filename?: string; existingId?: string;}) => string`;

Specifies an id for the referenced `<svg>`, set as the `id` attribute on the
root. An id is required in order for use[href] to work. A default is provided if
this is not defined.

### Options shared with `@svg-use/core`

- [`getThemeSubstitutions`](/packages/core/api-docs/type-aliases/TransformOptions.md#getthemesubstitutions)
- [`componentFactory`](/packages/core/api-docs/interfaces/ModuleFactoryOptions.md#componentfactory)
