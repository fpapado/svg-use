import { defineConfig } from 'vite';
import { vuePlugin } from './vue-plugin.js';

// Builds the library (JS only): compiles the SFC with @vitejs/plugin-vue.
// Types come from tsc, with the Vue content mapper.
export default defineConfig({
  plugins: [vuePlugin()],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'index',
    },
    rolldownOptions: {
      // Use the consumer's copy of Vue
      external: ['vue'],
    },
    sourcemap: true,
    // Leave minification to the consumer's bundler, as with tsc output
    minify: false,
  },
});
