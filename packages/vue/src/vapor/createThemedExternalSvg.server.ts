import { defineComponent, h } from 'vue';
import { ThemedExternalSvg } from './component.js';
import type { FactoryProps } from '../createThemedExternalSvg.js';
import type { ThemedExternalSvgComponent } from './createThemedExternalSvg.js';

/**
 * The server version of the Vapor `createThemedExternalSvg`, used by the server
 * build in place of it (see `index.server.ts`).
 *
 * On the server, components render to strings, and Vapor's DOM functions
 * (`createComponent` etc.) are not available. The server build compiles the SFC
 * to render the same HTML as on the client, so that the client can hydrate it.
 * This wrapper adds no markup, so a render function is enough.
 *
 * Typed as the client component, so that the two are interchangeable.
 */
export const createThemedExternalSvg = ({
  url,
  id,
  viewBox,
}: FactoryProps): ThemedExternalSvgComponent =>
  defineComponent({
    name: 'ThemedExternalSvg',
    props: {
      color: String,
      colorSecondary: String,
      colorTertiary: String,
    },
    setup: (props) => () =>
      h(ThemedExternalSvg, { ...props, iconUrl: url, iconId: id, viewBox }),
  }) as unknown as ThemedExternalSvgComponent;
