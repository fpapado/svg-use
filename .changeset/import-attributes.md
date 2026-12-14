---
'@svg-use/core': minor
'@svg-use/rollup': minor
'@svg-use/vite': minor
'@svg-use/webpack': minor
---

Support import attributes, now the recommended way to opt into svg-use:
`import { Component } from './arrow.svg' with { type: 'svg-use' }`, and
`with { type: 'svg-use', theme: 'none' }` in place of `?svgUse&noTheme`. The
`?svgUse` query keeps working, as a fallback for toolchains without import
attributes support.

- `@svg-use/rollup`: resolves imports with svg-use attributes (Rollup 4.0.0+).
- `@svg-use/vite`: rewrites them to the equivalent query, in dev and builds
  (Vite 6+). Vite 8 is now part of the supported peer range.
- `@svg-use/webpack`: match them with `Rule.with` (webpack 5.92.0+); see the
  README for the rule setup.
- `@svg-use/core`: adds `parseImportAttributes`, for plugin authors.
- Each plugin ships opt-in TypeScript 7.1+ declarations, at
  `@svg-use/<plugin>/client-import-attributes`.
