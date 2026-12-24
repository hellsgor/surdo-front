import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    include: ['**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/unit/setup.ts'],
    env: {
      STRAPI_DEV_URL: 'http://localhost:1337',
      GRAPHQL_PATH: '/graphql',
    },
  },
});
