import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/ui/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reportsDirectory: 'tests/results/coverage-ui',
      reporter: ['text', 'html', 'json-summary'],
      include: ['features/**/*.ts'],
      exclude: ['features/**/mockData.ts'],
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
});
