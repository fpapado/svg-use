---
'@svg-use/vite': patch
---

In the dev server, export `url` as a string, as in builds and as the types
declare. It was a `URL` object, which components that check their prop types,
such as Vue's, warned about.
