import { defineConfig } from 'vite';
import { vuePlugin } from './vue-plugin.js';

// Builds the library (JS only): compiles the SFCs with @vitejs/plugin-vue.
// Types come from tsc, with the Vue content mapper.
//
// It runs twice: `vite build` for the client (dist/), and `vite build --ssr`
// for the server (dist/server/), where the SFCs compile to string renderers.
// The server build exists for Vapor mode, whose client build uses DOM
// functions that Vue's Node build does not have. package.json picks the server
// build with the `node` export condition, as Vue itself does.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [vuePlugin()],
  build: {
    lib: {
      entry: {
        'index': 'src/index.ts',
        // Opt-in Vapor mode components (Vue 3.6+), with a separate server
        // version of the component factory
        'vapor/index': isSsrBuild
          ? 'src/vapor/index.server.ts'
          : 'src/vapor/index.ts',
      },
      formats: ['es'],
    },
    outDir: isSsrBuild ? 'dist/server' : 'dist',
    // The client build empties dist/, so the server build must not empty it
    emptyOutDir: !isSsrBuild,
    rolldownOptions: {
      // Use the consumer's copy of Vue, including vue/server-renderer
      external: [/^vue(\/|$)/],
    },
    sourcemap: true,
    // Leave minification to the consumer's bundler, as with tsc output
    minify: false,
  },
}));
