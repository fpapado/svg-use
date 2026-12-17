import fs from 'node:fs';
import vue from '@vitejs/plugin-vue';

/**
 * The SFC compiler, shared by the build and the tests.
 *
 * To resolve imported prop types (`defineProps<ThemedExternalSvgProps>()`),
 * the compiler loads `typescript` for file system access. `typescript` here
 * is TypeScript 7, which has no JavaScript API, so pass the file system
 * directly. That is enough for relative imports.
 */
export const vuePlugin = () =>
  vue({
    script: {
      fs: {
        fileExists: (file) => fs.existsSync(file),
        readFile: (file) => fs.readFileSync(file, 'utf8'),
        realpath: (file) => fs.realpathSync(file),
      },
    },
  });
