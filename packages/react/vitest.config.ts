import { defineProject } from 'vitest/config';

export default defineProject({
  server: {
    watch: {
      ignored: [
        // allow builds to trigger tests (since the loader tests operate with
        // the JS files)
        '!**/dist/**',
      ],
    },
  },
  test: {
    testTimeout: 1000,
    environment: 'happy-dom',
    setupFiles: ['./vitest-setup.ts'],
  },
});
