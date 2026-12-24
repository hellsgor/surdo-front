import { defineConfig } from '@playwright/test';

import devConfig, { baseURL, cmsServer, testEnv } from './playwright.config';
import { cmsURL } from './tests/e2e/support/fixtures.mjs';

export default defineConfig({
  ...devConfig,
  testMatch: 'revalidation.spec.ts',
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: [
    cmsServer,
    {
      command: 'next build && next start --hostname 127.0.0.1 --port 3210',
      url: baseURL,
      timeout: 180_000,
      env: {
        ...testEnv,
        STRAPI_PROD_URL: cmsURL,
        SURDO_TEST_DIST_DIR: 'build/e2e-production',
      },
    },
  ],
});
