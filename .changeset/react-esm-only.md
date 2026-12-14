---
'@svg-use/react': major
---

Publish ESM only. The CommonJS build (`dist/commonjs`) and the `main`, `module`
and `types` fields are removed; the package now has a single `exports` entry.
Node.js versions that support `require()` of ES modules (20.19+, 22.12+) can
still `require('@svg-use/react')`, and bundlers are unaffected.

Also exports the `ThemedExternalSvgComponent` type, so modules that re-export
generated components have a portable type to infer.
