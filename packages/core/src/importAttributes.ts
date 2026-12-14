import type { Result } from './result.js';

/**
 * The value of the `type` import attribute that opts an SVG import into
 * svg-use.
 *
 * @example
 * ```ts
 * import { Component } from './arrow.svg' with { type: 'svg-use' };
 * ```
 *
 * @category Import attributes
 */
export const importAttributeType = 'svg-use';

/**
 * The value of the `theme` import attribute that skips the theme
 * substitutions, equivalent to the `noTheme` query parameter.
 *
 * @example
 * ```ts
 * import { Component } from './flag.svg' with { type: 'svg-use', theme: 'none' };
 * ```
 *
 * @category Import attributes
 */
export const importAttributeNoTheme = 'none';

/**
 * The svg-use options that an import requested via its import attributes.
 *
 * @category Import attributes
 */
export type SvgUseImportAttributes = {
  /** Whether to apply the theme substitutions to the SVG. */
  theme: boolean;
};

/**
 * Reads svg-use options from the import attributes of an import statement or
 * dynamic `import()`, as bundlers expose them to plugins.
 *
 * Returns `null` data when the import did not opt into svg-use (its `type`
 * attribute is not {@link importAttributeType}), so other plugins can handle
 * it. Returns a failure for invalid values of svg-use's own attributes, so that
 * typos fail the build instead of silently changing the output.
 *
 * @category Import attributes
 */
export function parseImportAttributes(
  attributes: Readonly<Record<string, string>> | undefined,
): Result<SvgUseImportAttributes | null, string> {
  if (attributes?.type !== importAttributeType) {
    return { type: 'success', data: null };
  }

  const { theme } = attributes;

  if (theme !== undefined && theme !== importAttributeNoTheme) {
    return {
      type: 'failure',
      error: `Unsupported value for the "theme" import attribute: ${JSON.stringify(theme)}. Use ${JSON.stringify(importAttributeNoTheme)} to skip the theme, or omit the attribute to apply it.`,
    };
  }

  return { type: 'success', data: { theme: theme === undefined } };
}
