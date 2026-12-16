# Shared Vue library

The Vue counterpart of [shared-react-library](../shared-react-library/): an icon
library, whose SVGs are made themeable with `@svg-use/core` ahead of time, and
whose generated modules export components from `@svg-use/vue`.

The only difference from the React library is the `componentFactory` in
`generate-icon-modules.mts`. Refer to
[the shared-react-library README](../shared-react-library/README.md) for why the
library is built this way.
