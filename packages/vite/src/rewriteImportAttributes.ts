import { init, parse } from 'es-module-lexer';
import MagicString from 'magic-string';
import { importAttributeType, parseImportAttributes } from '@svg-use/core';
import { queryForImportAttributes } from '@svg-use/rollup';

/**
 * Matches the options argument of a dynamic import, when it is a plain object
 * literal with only a `with` key, such as `{ with: { type: 'svg-use' } }`.
 * Captures the body of the `with` object as `body`.
 */
const DYNAMIC_IMPORT_OPTIONS =
  /^\s*,\s*\{\s*(?:with|["']with["'])\s*:\s*\{(?<body>[^{}]*)\}\s*,?\s*\}\s*,?\s*$/;

/** Matches `key: 'value'` pairs, with quoted or unquoted keys. */
const ATTRIBUTE_ENTRY =
  /(?:(?<bareKey>[A-Za-z_$][\w$]*)|"(?<doubleQuotedKey>[^"]*)"|'(?<singleQuotedKey>[^']*)')\s*:\s*(?:"(?<doubleQuotedValue>[^"]*)"|'(?<singleQuotedValue>[^']*)')/g;

function parseDynamicImportAttributes(
  optionsSource: string,
): Record<string, string> | null {
  const body = DYNAMIC_IMPORT_OPTIONS.exec(optionsSource)?.groups?.body;
  if (body === undefined) {
    return null;
  }

  const attributes: Record<string, string> = {};
  for (const { groups } of body.matchAll(ATTRIBUTE_ENTRY)) {
    const key =
      groups!.bareKey ?? groups!.doubleQuotedKey ?? groups!.singleQuotedKey;
    attributes[key] = groups!.doubleQuotedValue ?? groups!.singleQuotedValue;
  }
  return attributes;
}

/**
 * Vite does not pass import attributes of static imports to `resolveId`: its
 * import analysis (`vite:import-analysis` in dev, `vite:build-import-analysis`
 * in Vite 6/7 builds) removes static `with` clauses, and in dev resolves
 * without attributes. Dynamic import attributes are served to the browser
 * as-is in dev, which rejects unknown `type` values. This rewrites imports of
 * SVGs with svg-use import attributes to the equivalent `?svgUse` query, and
 * removes the attributes.
 *
 * `import { Component } from './icon.svg' with { type: 'svg-use' }` becomes
 * `import { Component } from './icon.svg?svgUse'`, and
 * `import('./icon.svg', { with: { type: 'svg-use' } })` becomes
 * `import('./icon.svg?svgUse')`.
 *
 * It also runs in builds, because Vite 6 and 7 builds only pass attributes for
 * dynamic imports, and Rolldown-based (Vite 8) builds only pass them with
 * `experimental.importAttributes`.
 *
 * Upstream: https://github.com/vitejs/vite/issues/14674 (plugins do not get
 * import attributes for source files) and
 * https://github.com/rolldown/rolldown/issues/11368 (attributes in Rolldown's
 * bundled dev mode).
 *
 * Once Vite passes import attributes to `resolveId` everywhere, this rewrite
 * can be dropped in favour of `@svg-use/rollup`'s `resolveId` handling. Keeping
 * it is harmless, since both produce the same `?svgUse` ids.
 * `viteImportAttributes.canary.spec.ts` fails when Vite's dev server changes
 * this behaviour.
 *
 * @returns null if nothing was rewritten
 */
export async function rewriteImportAttributes(
  code: string,
  id: string,
): Promise<{
  code: string;
  map: ReturnType<MagicString['generateMap']>;
} | null> {
  // Fast path, for the vast majority of modules
  if (!code.includes(importAttributeType)) {
    return null;
  }

  await init();

  let imports;
  try {
    [imports] = parse(code, id);
  } catch {
    // Not valid JS (yet); let later plugins report errors
    return null;
  }

  const s = new MagicString(code);
  let changed = false;

  for (const imp of imports) {
    // Skip `import.meta`, and dynamic imports with non-literal specifiers
    if (
      imp.type === 'import-meta' ||
      imp.specifier === undefined ||
      (imp.type === 'dynamic' && imp.glob)
    ) {
      continue;
    }

    const specifier = imp.specifier;
    const isDynamic = imp.type === 'dynamic';

    let attributes: Record<string, string> | null;
    // The span that holds the attributes, which is removed
    let attributesStart: number;
    let attributesEnd: number;

    if (isDynamic) {
      if (imp.attributesStart === -1) {
        continue;
      }
      // imp.start..imp.end is the specifier, including its quotes; the options
      // run until the closing parenthesis, at imp.importEnd - 1
      attributesStart = imp.end;
      attributesEnd = imp.importEnd - 1;
      attributes = parseDynamicImportAttributes(
        code.slice(attributesStart, attributesEnd),
      );
    } else {
      if (imp.attributes === null) {
        continue;
      }
      // imp.start..imp.end is the specifier, excluding its quotes
      attributesStart = imp.end + 1;
      attributesEnd = imp.importEnd;
      attributes = Object.fromEntries(imp.attributes);
    }

    if (attributes === null) {
      if (code.slice(imp.end, imp.importEnd).includes(importAttributeType)) {
        throw new Error(
          `[svg-use] Could not read the import attributes of the dynamic import of "${specifier}" in ${id}. Use a literal object, such as \`import("./icon.svg", { with: { type: "${importAttributeType}" } })\`.`,
        );
      }
      continue;
    }

    const parsed = parseImportAttributes(attributes);

    if (parsed.type === 'failure') {
      throw new Error(
        `[svg-use] ${parsed.error} (importing "${specifier}" in ${id})`,
      );
    }

    if (parsed.data === null) {
      continue;
    }

    const [specifierPath] = specifier.split('?');
    if (!specifierPath.endsWith('.svg')) {
      throw new Error(
        `[svg-use] The "${importAttributeType}" import attribute only supports .svg files, but got "${specifier}" in ${id}.`,
      );
    }

    const newSpecifier = specifierPath + queryForImportAttributes(parsed.data);

    s.overwrite(
      imp.start,
      imp.end,
      isDynamic ? JSON.stringify(newSpecifier) : newSpecifier,
    );
    s.remove(attributesStart, attributesEnd);
    changed = true;
  }

  if (!changed) {
    return null;
  }

  return {
    code: s.toString(),
    map: s.generateMap({ hires: 'boundary', source: id }),
  };
}
