[**@svg-use/vue**](../README.md)

---

[@svg-use/vue](../README.md) / ThemedExternalSvg

# Variable: ThemedExternalSvg

> `const` **ThemedExternalSvg**: `DefineComponent`\<`ExtractPropTypes`\<\{
> `color`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorSecondary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorTertiary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `iconId`: \{ `required`: `true`; `type`: `PropType`\<`string`\>; \};
> `iconUrl`: \{ `required`: `true`; `type`: `PropType`\<`string`\>; \};
> `viewBox`: \{ `required`: `true`; `type`: `PropType`\<`string`\>; \}; \}\>, ()
> => `VNode`\<`RendererNode`, `RendererElement`, \{\[`key`: `string`\]: `any`;
> \}\>, \{ \}, \{ \}, \{ \}, `ComponentOptionsMixin`, `ComponentOptionsMixin`,
> \{ \}, `string`, `PublicProps`, `ToResolvedProps`\<`ExtractPropTypes`\<\{
> `color`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorSecondary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `colorTertiary`:
> [`StringConstructor`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String);
> `iconId`: \{ `required`: `true`; `type`: `PropType`\<`string`\>; \};
> `iconUrl`: \{ `required`: `true`; `type`: `PropType`\<`string`\>; \};
> `viewBox`: \{ `required`: `true`; `type`: `PropType`\<`string`\>; \}; \}\>, \{
> \}\>, \{ \}, \{ \}, \{ \}, \{ \}, `string`, `ComponentProvideOptions`, `true`,
> \{ \}, `any`\>

Defined in: ThemedExternalSvg.ts:121

The main Vue component, which wires up `svg > use[href]`, as well as the default
theme (custom properties) from `@svg-use/core`. Accepts props for setting the
color. Any other attributes (`role`, `aria-label`, `class`, `style` etc.) are
passed to the `svg` element.

A template ref on this component exposes the `svg` element as `$el`.
