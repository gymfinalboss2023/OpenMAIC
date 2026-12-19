// Runs build.ts through Vitest so the app's `@/` imports resolve exactly as in the repo's tests.
import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: resolve(__dirname, '../..'),
  resolve: { alias: { '@': resolve(__dirname, '../..') } },
  test: {
    environment: 'jsdom',
    include: ['examples/grf-gestion-riesgos/build.ts'],
    testTimeout: 120000,
  },
});
