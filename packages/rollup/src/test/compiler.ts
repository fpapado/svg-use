import { type OutputOptions, rollup } from 'rollup';
import svgUse from '../../dist/index.js';

import type { PluginOptions } from '../index.js';

export async function build(
  fixturePath: string,
  pluginOptions: PluginOptions,
  outputOptions: OutputOptions = {},
) {
  const bundle = await rollup({
    input: fixturePath,
    plugins: [svgUse(pluginOptions)],
    // This is added by the plugin, but for simplicity we do not resolve it here
    external: ['@svg-use/react'],
  });

  // generate output specific code in-memory
  const { output } = await bundle.generate({
    ...(outputOptions.dir === undefined && { file: 'bundle.js' }),
    format: 'es',
    ...outputOptions,
  });

  return output;
}
