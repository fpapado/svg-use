/** Props of `ThemedExternalSvg`. Kept in a `.ts` file, so that the published
 * types can refer to them without referring to the `.vue` file. */
export interface ThemedExternalSvgProps {
  /**
   * The URL of the SVG, to be included in `svg > use[href]`. Note that this
   * URL must be on the same origin as the site, otherwise no SVG will be
   * displayed. There is no mechanism for cross-origin svg[use].
   */
  iconUrl: string;
  /** The id of the referent icon, in the destination SVG. */
  iconId: string;
  /** The viewBox of the referent SVG; used to ensure the same scaling. */
  viewBox: string;
  /** The primary colour, `--svg-use-color-primary` */
  color?: string;
  /** The secondary colour, `--svg-use-color-secondary` */
  colorSecondary?: string;
  /** The tertiary colour, `--svg-use-color-tertiary` */
  colorTertiary?: string;
}

/** The theme props of the components returned by `createThemedExternalSvg`. */
export type ThemeProps = Pick<
  ThemedExternalSvgProps,
  'color' | 'colorSecondary' | 'colorTertiary'
>;
