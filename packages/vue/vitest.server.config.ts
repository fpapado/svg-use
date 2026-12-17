import { defineProject } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

// Server rendering tests, in Node. Vitest transforms the code for SSR here, so
// the SFCs compile to string renderers and `import.meta.env.SSR` is true, as in
// the server build.
export default defineProject({
  plugins: [vue()],
  test: {
    name: 'vue-server',
    environment: 'node',
    include: ['src/**/*.server.spec.ts'],
  },
});
