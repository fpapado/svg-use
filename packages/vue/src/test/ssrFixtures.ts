/**
 * The HTML that the components render on the server. The server tests check
 * that they render it, and the browser tests hydrate it, so that the two stay
 * in step.
 */
export const factoryProps = {
  url: '/my-icon.svg',
  id: 'my-id',
  viewBox: '0 0 24 24',
};

export const serverHtml =
  '<svg role="img" aria-label="My icon" viewBox="0 0 24 24" style="--svg-use-color-primary:red;"><use href="/my-icon.svg#my-id"></use></svg>';
