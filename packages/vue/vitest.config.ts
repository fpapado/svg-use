import { defineProject } from 'vitest/config';
import { vuePlugin } from './vue-plugin.js';

export default defineProject({
  // Tests import the .vue file, so they need the SFC compiler too
  plugins: [vuePlugin()],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./vitest-setup.ts'],
  },
});
