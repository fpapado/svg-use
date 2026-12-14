import { describe, expect, test } from 'vitest';
import { rewriteImportAttributes } from './rewriteImportAttributes.js';

const rewrite = async (code: string) =>
  (await rewriteImportAttributes(code, '/src/main.js'))?.code ?? null;

describe('rewriteImportAttributes', () => {
  test('rewrites static imports and re-exports, and removes the attributes', async () => {
    expect(
      await rewrite(`import { Component } from './a.svg' with { type: 'svg-use' };
import { url } from "./b.svg" with { theme: "none", type: "svg-use" };
export { id } from './c.svg' with { type: 'svg-use' };`),
    ).toMatchInlineSnapshot(`
      "import { Component } from './a.svg?svgUse';
      import { url } from "./b.svg?svgUse&noTheme";
      export { id } from './c.svg?svgUse';"
    `);
  });

  test('rewrites dynamic imports with literal options', async () => {
    expect(
      await rewrite(`const a = () => import('./a.svg', { with: { type: 'svg-use' } });
const b = () => import("./b.svg", { "with": { "type": "svg-use", theme: 'none' }, },);`),
    ).toMatchInlineSnapshot(`
      "const a = () => import("./a.svg?svgUse");
      const b = () => import("./b.svg?svgUse&noTheme");"
    `);
  });

  test('leaves other imports untouched', async () => {
    const code = `import json from './data.json' with { type: 'json' };
import url from './a.svg';
import './svg-use.css';
const x = () => import(\`./\${name}.svg\`, { with: { type: 'svg-use' } });`;
    expect(await rewrite(code)).toBeNull();
  });

  test('skips modules that do not mention svg-use', async () => {
    expect(await rewrite(`import a from './a.svg';`)).toBeNull();
  });

  test('fails on an unsupported theme', async () => {
    await expect(
      rewrite(
        `import { url } from './a.svg' with { type: 'svg-use', theme: 'dark' };`,
      ),
    ).rejects.toThrow(/Unsupported value for the "theme" import attribute/);
  });

  test('fails on non-SVG imports', async () => {
    await expect(
      rewrite(`import { url } from './a.png' with { type: 'svg-use' };`),
    ).rejects.toThrow(/only supports \.svg files/);
  });

  test('fails on dynamic import options it cannot read', async () => {
    await expect(
      rewrite(
        `const a = () => import('./a.svg', { with: attributes, other: 'svg-use' });`,
      ),
    ).rejects.toThrow(/Could not read the import attributes/);
  });
});
