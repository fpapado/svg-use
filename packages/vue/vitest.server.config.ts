import { defineProject } from 'vitest/config';
import { vuePlugin } from './vue-plugin.js';

// Server rendering tests, in Node. Vitest transforms the code for SSR here, so
// the SFCs compile to string renderers, as in the server build.
export default defineProject({
  plugins: [vuePlugin()],
  test: {
    name: 'vue-server',
    environment: 'node',
    include: ['src/**/*.server.spec.ts'],
  },
});
