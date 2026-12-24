import { defineConfig } from '@playwright/test';

import { cmsURL, site } from './tests/e2e/support/fixtures.mjs';

export const baseURL = 'http://127.0.0.1:3210';

export const cmsServer = {
  command: 'node tests/e2e/support/cms.mjs',
  url: cmsURL + '/health',
};

export const testEnv = {
  GRAPHQL_PATH: '/graphql',
  SITE_URL: site,
  STRAPI_WEBHOOK_SECRET: 'playwright-only',
};

export default defineConfig({
  testDir: './tests/e2e',
  // Сценарии публикации последовательно меняют состояние тестового GraphQL.
  workers: 1,
  timeout: 60_000,
  projects: (['chromium', 'firefox', 'webkit'] as const).map((name) => ({
    name,
    use: { browserName: name },
  })),
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    storageState: {
      cookies: [
        {
          name: 'cookie_consent',
          value: '1',
          domain: '127.0.0.1',
          path: '/',
          expires: -1,
          httpOnly: false,
          secure: false,
          sameSite: 'Lax',
        },
      ],
      origins: [],
    },
  },
  webServer: [
    cmsServer,
    {
      command: 'next dev --hostname 127.0.0.1 --port 3210',
      url: baseURL,
      timeout: 120_000,
      env: {
        ...testEnv,
        STRAPI_DEV_URL: cmsURL,
        SURDO_TEST_DIST_DIR: 'build/e2e-dev',
      },
    },
  ],
});
