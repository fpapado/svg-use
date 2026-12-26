---
'@svg-use/core': patch
---

Restrict root-only transforms in `transformSvgForUseHref` (`id` assignment,
`viewBox` extraction, and `width`/`height` dimension removal) to the root
`<svg>` element, preserving attributes and dimensions on nested `<svg>`
elements.
