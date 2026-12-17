[**@svg-use/vue**](../../README.md)

---

[@svg-use/vue](../../README.md) / [index](../README.md) / ThemedExternalSvgProps

# Interface: ThemedExternalSvgProps

Defined in: props.ts:3

Props of `ThemedExternalSvg`. Kept in a `.ts` file, so that the published types
can refer to them without referring to the `.vue` file.

## Properties

### color?

> `optional` **color?**: `string`

Defined in: props.ts:15

The primary colour, `--svg-use-color-primary`

---

### colorSecondary?

> `optional` **colorSecondary?**: `string`

Defined in: props.ts:17

The secondary colour, `--svg-use-color-secondary`

---

### colorTertiary?

> `optional` **colorTertiary?**: `string`

Defined in: props.ts:19

The tertiary colour, `--svg-use-color-tertiary`

---

### iconId

> **iconId**: `string`

Defined in: props.ts:11

The id of the referent icon, in the destination SVG.

---

### iconUrl

> **iconUrl**: `string`

Defined in: props.ts:9

The URL of the SVG, to be included in `svg > use[href]`. Note that this URL must
be on the same origin as the site, otherwise no SVG will be displayed. There is
no mechanism for cross-origin svg[use].

---

### viewBox

> **viewBox**: `string`

Defined in: props.ts:13

The viewBox of the referent SVG; used to ensure the same scaling.
