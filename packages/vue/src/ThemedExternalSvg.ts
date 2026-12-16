import {
  computed,
  defineComponent,
  h,
  inject,
  mergeProps,
  provide,
  watchPostEffect,
  type InjectionKey,
  type Plugin,
  type PropType,
} from 'vue';
import { runtimeChecks } from './runtimeChecks.dev.js';

export type Config = {
  /**
   * Used to rewrite paths at runtime. This is most useful to account for
   * hosting your assets on a CDN.
   *
   * Because svg[use] does not support CORS, it is not possible to reference
   * external SVGs from a CDN. Hosting static assets and scripts separately from
   * an application origin is relatively common, so this poses a problem. One
   * possible workaround is to proxy the SVGs via your origin to the CDN. In
   * order to achieve that, you need a way to rewrite the URLs.
   *
   * Note: This does not set up any proxying; your application/server code is
   * responsible for that.
   */
  rewritePath?: (pathOrHref: string) => string;

  /**
   * Toggles runtime checks, which help catch common pitfalls with using
   * external SVGs, such as needing to be on the same origin.
   *
   * @defaultValue true
   */
  runtimeChecksEnabled?: boolean;
};

const defaultConfig: Config = {
  runtimeChecksEnabled: true,
};

/**
 * The injection key for the {@link Config} of `ThemedExternalSvg`. Because
 * `ThemedExternalSvg` is usually a compilation target, this allows you to
 * inject configuration without changing the signature of modules.
 *
 * You would typically use {@link createSvgUse} or {@link provideSvgUseConfig}
 * instead of this key directly.
 *
 * @category Primary exports
 */
export const configKey: InjectionKey<Config> = Symbol('svg-use config');

/**
 * Creates a Vue plugin, that provides the {@link Config} of
 * `ThemedExternalSvg` to the whole application.
 *
 * Pass a `reactive` object, if you need to change the config at runtime.
 *
 * @category Primary exports
 *
 * @example
 * ```ts
 * import { createApp } from 'vue';
 * import { createSvgUse } from '@svg-use/vue';
 * import App from './App.vue';
 *
 * createApp(App)
 *   .use(
 *     createSvgUse({
 *       // Add any config options here
 *       rewritePath: (pathOrHref) => pathOrHref,
 *       runtimeChecksEnabled: import.meta.env.DEV,
 *     }),
 *   )
 *   .mount('#app');
 * ```
 */
export const createSvgUse = (config: Config): Plugin => ({
  install(app) {
    app.provide(configKey, config);
  },
});

/**
 * Provides the {@link Config} of `ThemedExternalSvg` to the descendants of the
 * current component. Call it in `setup()` or `<script setup>`. Useful when only
 * part of an application needs a different config.
 *
 * @category Primary exports
 */
export const provideSvgUseConfig = (config: Config): void => {
  provide(configKey, config);
};

/**
 * Props for the colours of the default theme (custom properties) from
 * `@svg-use/core`.
 */
const themeProps = {
  /** The primary colour, `--svg-use-color-primary` */
  color: String,
  /** The secondary colour, `--svg-use-color-secondary` */
  colorSecondary: String,
  /** The tertiary colour, `--svg-use-color-tertiary` */
  colorTertiary: String,
} as const;

/**
 * The main Vue component, which wires up `svg > use[href]`, as well as the
 * default theme (custom properties) from `@svg-use/core`. Accepts props for
 * setting the color. Any other attributes (`role`, `aria-label`, `class`,
 * `style` etc.) are passed to the `svg` element.
 *
 * A template ref on this component exposes the `svg` element as `$el`.
 *
 * @category Primary exports
 */
export const ThemedExternalSvg = defineComponent({
  name: 'ThemedExternalSvg',
  // Merged manually, so that the theme custom properties take precedence over
  // any `style` attribute, as in `@svg-use/react`
  inheritAttrs: false,
  props: {
    /**
     * The URL of the SVG, to be included in `svg > use[href]`. Note that this
     * URL must be on the same origin as the site, otherwise no SVG will be
     * displayed. There is no mechanism for cross-origin svg[use].
     */
    iconUrl: { type: String as PropType<string>, required: true },
    /** The id of the referent icon, in the destination SVG. */
    iconId: { type: String as PropType<string>, required: true },
    /** The viewBox of the referent SVG; used to ensure the same scaling. */
    viewBox: { type: String as PropType<string>, required: true },
    ...themeProps,
  },
  setup(props, { attrs }) {
    const config = inject(configKey, defaultConfig);

    const transformedUrl = computed(() =>
      config.rewritePath ? config.rewritePath(props.iconUrl) : props.iconUrl,
    );

    // Runs after mounting (and is a no-op during SSR), like an effect in React
    watchPostEffect(() => {
      if (config.runtimeChecksEnabled) {
        runtimeChecks(transformedUrl.value);
      }
    });

    return () =>
      h(
        'svg',
        mergeProps(attrs, {
          viewBox: props.viewBox,
          /**
           * These are all tied to the default theme. It might be beneficial to
           * define the theme as types, for posterity.
           */
          style: {
            '--svg-use-color-primary': props.color,
            '--svg-use-color-secondary': props.colorSecondary,
            '--svg-use-color-tertiary': props.colorTertiary,
          },
        }),
        [h('use', { href: `${transformedUrl.value}#${props.iconId}` })],
      );
  },
});

export type FactoryProps = { url: string; id: string; viewBox: string };

/**
 * A component factory for a specific {@link ThemedExternalSvg}, which bakes in
 * its url, id and viewBox. Useful for module organisation, and as a target for
 * `@svg-use/core`'s `createJsModule` factory function.
 *
 * @category Primary exports
 */
export const createThemedExternalSvg = ({ url, id, viewBox }: FactoryProps) =>
  defineComponent({
    name: 'ThemedExternalSvg',
    props: themeProps,
    // Other attributes fall through to ThemedExternalSvg
    setup: (props) => () =>
      h(ThemedExternalSvg, {
        ...props,
        iconUrl: url,
        iconId: id,
        viewBox,
      }),
  });

/**
 * The component returned by {@link createThemedExternalSvg}.
 *
 * Exported so that modules re-exporting such a component (e.g. generated icon
 * modules in a shared library) have a portable, named type to infer.
 */
export type ThemedExternalSvgComponent = ReturnType<
  typeof createThemedExternalSvg
>;
