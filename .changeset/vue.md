---
'@svg-use/vue': minor
---

Add `@svg-use/vue`, a Vue 3 counterpart to `@svg-use/react`. It exports
`ThemedExternalSvg`, the `createThemedExternalSvg` component factory, and
`createSvgUse` / `provideSvgUseConfig` for runtime config. Use it with the
bundler plugins by setting `componentFactory.importFrom` to `@svg-use/vue`.

Also exports Vapor mode versions of the components from `@svg-use/vue/vapor`,
for Vue 3.6+. Both entries support server-side rendering.
