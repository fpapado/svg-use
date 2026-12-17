[**@svg-use/vue**](../../README.md)

---

[@svg-use/vue](../../README.md) / [index](../README.md) /
createThemedExternalSvg

# Function: createThemedExternalSvg()

> **createThemedExternalSvg**(`__namedParameters`):
> `DefineComponent`\<`ExtractPropTypes`\<\{ `color`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorSecondary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorTertiary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> \}\>, () => `VNode`\<`RendererNode`, `RendererElement`, \{\[`key`: `string`\]:
> `any`; \}\>, \{ \}, \{ \}, \{ \}, `ComponentOptionsMixin`,
> `ComponentOptionsMixin`, \{ \}, `string`, `PublicProps`,
> `ToResolvedProps`\<`ExtractPropTypes`\<\{ `color`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorSecondary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorTertiary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> \}\>, \{ \}\>, \{ \}, \{ \}, \{ \}, \{ \}, `string`,
> `ComponentProvideOptions`, `true`, \{ \}, `any`\>

Defined in:
[createThemedExternalSvg.ts:16](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/createThemedExternalSvg.ts#L16)

A component factory for a specific
[ThemedExternalSvg](../variables/ThemedExternalSvg.md), which bakes in its url,
id and viewBox. Useful for module organisation, and as a target for
`@svg-use/core`'s `createJsModule` factory function.

This cannot be an SFC: an SFC defines one component, while this creates a new
one for each SVG at runtime, so it uses a render function.

## Parameters

### \_\_namedParameters

[`FactoryProps`](../type-aliases/FactoryProps.md)

## Returns

`DefineComponent`\<`ExtractPropTypes`\<\{ `color`:
[`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
`colorSecondary`:
[`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
`colorTertiary`:
[`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
\}\>, () => `VNode`\<`RendererNode`, `RendererElement`, \{\[`key`: `string`\]:
`any`; \}\>, \{ \}, \{ \}, \{ \}, `ComponentOptionsMixin`,
`ComponentOptionsMixin`, \{ \}, `string`, `PublicProps`,
`ToResolvedProps`\<`ExtractPropTypes`\<\{ `color`:
[`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
`colorSecondary`:
[`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
`colorTertiary`:
[`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
\}\>, \{ \}\>, \{ \}, \{ \}, \{ \}, \{ \}, `string`, `ComponentProvideOptions`,
`true`, \{ \}, `any`\>
