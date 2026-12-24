import { type APIRequestContext, expect } from '@playwright/test';

import { cmsURL } from './fixtures.mjs';

export async function setScenario(
  request: APIRequestContext,
  scenario: string,
) {
  expect((await request.post(cmsURL + '/scenario/' + scenario)).ok()).toBe(
    true,
  );
  const response = await request.post('/api/revalidate', {
    headers: { 'x-strapi-webhook-secret': 'playwright-only' },
  });
  expect(response.ok()).toBe(true);
}

// Кеш Next dev переживает перезапуск сервера. Сбрасываем данные предыдущего прогона.
export async function resetCms({ request }: { request: APIRequestContext }) {
  await setScenario(request, 'reset');
}
