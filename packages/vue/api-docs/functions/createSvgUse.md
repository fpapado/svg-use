[**@svg-use/vue**](../README.md)

---

[@svg-use/vue](../README.md) / createSvgUse

# Function: createSvgUse()

> **createSvgUse**(`config`): `Plugin`

Defined in: ThemedExternalSvg.ts:81

Creates a Vue plugin, that provides the [Config](../type-aliases/Config.md) of
`ThemedExternalSvg` to the whole application.

Pass a `reactive` object, if you need to change the config at runtime.

## Parameters

### config

[`Config`](../type-aliases/Config.md)

## Returns

`Plugin`

## Example

```ts
import { createApp } from 'vue';
import { createSvgUse } from '@svg-use/vue';
import App from './App.vue';

createApp(App)
  .use(
    createSvgUse({
      // Add any config options here
      rewritePath: (pathOrHref) => pathOrHref,
      runtimeChecksEnabled: import.meta.env.DEV,
    }),
  )
  .mount('#app');
```
