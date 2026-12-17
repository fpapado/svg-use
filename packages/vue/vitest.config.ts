import { defineProject } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { vuePlugin } from './vue-plugin.js';

export default defineProject({
  // Tests import the .vue files, so they need the SFC compiler too
  plugins: [vuePlugin()],
  test: {
    // Run in a real browser, where Vite resolves Vue as it does for apps.
    // Vitest's DOM emulation (happy-dom, jsdom) runs in Node and always
    // resolves with the `node` export condition, so `vue` is its Node build,
    // which has no Vapor runtime (as of 3.6).
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser: 'chromium' }],
    },
    setupFiles: ['./vitest-setup.ts'],
    // Server rendering tests run in Node instead; see vitest.server.config.ts
    exclude: ['**/node_modules/**', '**/*.server.spec.ts'],
  },
});
