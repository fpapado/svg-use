[**@svg-use/vue**](../../README.md)

---

[@svg-use/vue](../../README.md) / [index](../README.md) / ThemedExternalSvgProps

# Interface: ThemedExternalSvgProps

Defined in:
[props.ts:3](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/props.ts#L3)

Props of `ThemedExternalSvg`. Kept in a `.ts` file, so that the published types
can refer to them without referring to the `.vue` file.

## Properties

### color?

> `optional` **color?**: `string`

Defined in:
[props.ts:15](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/props.ts#L15)

The primary colour, `--svg-use-color-primary`

---

### colorSecondary?

> `optional` **colorSecondary?**: `string`

Defined in:
[props.ts:17](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/props.ts#L17)

The secondary colour, `--svg-use-color-secondary`

---

### colorTertiary?

> `optional` **colorTertiary?**: `string`

Defined in:
[props.ts:19](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/props.ts#L19)

The tertiary colour, `--svg-use-color-tertiary`

---

### iconId

> **iconId**: `string`

Defined in:
[props.ts:11](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/props.ts#L11)

The id of the referent icon, in the destination SVG.

---

### iconUrl

> **iconUrl**: `string`

Defined in:
[props.ts:9](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/props.ts#L9)

The URL of the SVG, to be included in `svg > use[href]`. Note that this URL must
be on the same origin as the site, otherwise no SVG will be displayed. There is
no mechanism for cross-origin svg[use].

---

### viewBox

> **viewBox**: `string`

Defined in:
[props.ts:13](https://github.com/fpapado/svg-use/blob/main/packages/vue/src/props.ts#L13)

The viewBox of the referent SVG; used to ensure the same scaling.
