[**@svg-use/vue**](../README.md)

---

[@svg-use/vue](../README.md) / configKey

# Variable: configKey

> `const` **configKey**: `InjectionKey`\<[`Config`](../type-aliases/Config.md)\>

Defined in: ThemedExternalSvg.ts:54

The injection key for the [Config](../type-aliases/Config.md) of
`ThemedExternalSvg`. Because `ThemedExternalSvg` is usually a compilation
target, this allows you to inject configuration without changing the signature
of modules.

You would typically use [createSvgUse](../functions/createSvgUse.md) or
[provideSvgUseConfig](../functions/provideSvgUseConfig.md) instead of this key
directly.
