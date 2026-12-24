import { provide, type InjectionKey, type Plugin } from 'vue';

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

export const defaultConfig: Config = {
  runtimeChecksEnabled: true,
};

/**
 * The injection key for the {@link Config} of `ThemedExternalSvg`.
 *
 * @category Primary exports
 */
export const configKey: InjectionKey<Config> = Symbol('svg-use config');

/**
 * Creates a Vue plugin, that provides the {@link Config} of
 * `ThemedExternalSvg` to the whole application.
 *
 * @category Primary exports
 */
export const createSvgUse = (config: Config): Plugin => ({
  install(app) {
    app.provide(configKey, config);
  },
});

/**
 * Provides the {@link Config} of `ThemedExternalSvg` to the descendants of the
 * current component. Call it in `setup()` or `<script setup>`.
 *
 * @category Primary exports
 */
export const provideSvgUseConfig = (config: Config): void => {
  provide(configKey, config);
};
