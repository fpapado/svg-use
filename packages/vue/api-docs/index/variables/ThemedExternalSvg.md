[**@svg-use/vue**](../../README.md)

---

[@svg-use/vue](../../README.md) / [index](../README.md) / ThemedExternalSvg

# Variable: ThemedExternalSvg

> `const` **ThemedExternalSvg**:
> `DefineComponent`\<[`ThemedExternalSvgProps`](../interfaces/ThemedExternalSvgProps.md)\>

Defined in:
[component.ts:17](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/component.ts#L17)

The main Vue component, which wires up `svg > use[href]`, as well as the default
theme (custom properties) from `@svg-use/core`. Accepts props for setting the
color. Any other attributes (`role`, `aria-label`, `class`, `style` etc.) are
passed to the `svg` element.

Typed explicitly, so that the published types do not import the `.vue` file,
which only resolves in bundlers. This is the only module that imports it.
