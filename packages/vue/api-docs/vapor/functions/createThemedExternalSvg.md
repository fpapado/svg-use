[**@svg-use/vue**](../../README.md)

---

[@svg-use/vue](../../README.md) / [vapor](../README.md) /
createThemedExternalSvg

# Function: createThemedExternalSvg()

> **createThemedExternalSvg**(`__namedParameters`):
> `DefineVaporSetupFnComponent`\<[`ThemeProps`](../../index/type-aliases/ThemeProps.md),
> \{ \}, `StaticSlots`,
> [`Record`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)\<`string`,
> `any`\>, `VaporComponentInstance`\<\{ \}, \{ \}, `StaticSlots`,
> [`Record`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)\<`string`,
> `any`\>, `Block`,
> [`Record`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)\<`string`,
> `any`\>\> \| `VaporFragment`\<`Block`\>,
> [`ThemeProps`](../../index/type-aliases/ThemeProps.md) & `object` &
> `ReservedProps` & `AllowedComponentProps` & `ComponentCustomProps`\>

Defined in:
[vapor/createThemedExternalSvg.ts:17](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/vapor/createThemedExternalSvg.ts#L17)

The Vapor mode counterpart of `createThemedExternalSvg`: a component factory for
a specific Vapor [ThemedExternalSvg](../variables/ThemedExternalSvg.md), which
bakes in its url, id and viewBox.

Vapor mode does not support render functions, so this creates the component with
`createComponent`, the same call that compiled Vapor templates make. Props are
passed as getters, so that they stay reactive.

## Parameters

### \_\_namedParameters

[`FactoryProps`](../../index/type-aliases/FactoryProps.md)

## Returns

`DefineVaporSetupFnComponent`\<[`ThemeProps`](../../index/type-aliases/ThemeProps.md),
\{ \}, `StaticSlots`,
[`Record`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)\<`string`,
`any`\>, `VaporComponentInstance`\<\{ \}, \{ \}, `StaticSlots`,
[`Record`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)\<`string`,
`any`\>, `Block`,
[`Record`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type)\<`string`,
`any`\>\> \| `VaporFragment`\<`Block`\>,
[`ThemeProps`](../../index/type-aliases/ThemeProps.md) & `object` &
`ReservedProps` & `AllowedComponentProps` & `ComponentCustomProps`\>
