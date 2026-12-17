import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import svgUse from '@svg-use/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    svgUse({
      // Generate Vue components, instead of the default React ones
      componentFactory: {
        functionName: 'createThemedExternalSvg',
        importFrom: '@svg-use/vue',
      },
    }),
  ],
  build: {
    assetsInlineLimit: (filePath) => {
      // Do not inline SVG images as base64, because base64 is not a valid target for
      // `use[href]`. If you can think of a more narrow check (such that it
      // only targets assets relevant to `@svg-use`), do let us know!
      return !filePath.endsWith('.svg');
    },
  },
});
