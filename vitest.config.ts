import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      'packages/*',
      // @svg-use/vue's server rendering tests, which run in Node
      'packages/vue/vitest.server.config.ts',
    ],
  },
});
