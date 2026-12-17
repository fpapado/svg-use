[**@svg-use/vue**](../../README.md)

---

[@svg-use/vue](../../README.md) / [vapor](../README.md) /
createThemedExternalSvg

# Function: createThemedExternalSvg()

> **createThemedExternalSvg**(`factoryProps`):
> `DefineVaporSetupFnComponent`\<[`ThemeProps`](../../index/type-aliases/ThemeProps.md)\>

Defined in: vapor/createThemedExternalSvg.ts:59

The Vapor mode counterpart of `createThemedExternalSvg`: a component factory for
a specific Vapor [ThemedExternalSvg](../variables/ThemedExternalSvg.md), which
bakes in its url, id and viewBox.

Vapor mode does not support render functions, so this creates the component with
`createComponent`, the same call that compiled Vapor templates make. Props are
passed as getters, so that they stay reactive.

## Parameters

### factoryProps

[`FactoryProps`](../../index/type-aliases/FactoryProps.md)

## Returns

`DefineVaporSetupFnComponent`\<[`ThemeProps`](../../index/type-aliases/ThemeProps.md)\>
