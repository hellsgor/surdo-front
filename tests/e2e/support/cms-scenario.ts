import { type APIRequestContext, expect } from '@playwright/test';

import { cmsURL } from './fixtures.mjs';

export async function changeCms(request: APIRequestContext, scenario: string) {
  expect((await request.post(cmsURL + '/scenario/' + scenario)).ok()).toBe(
    true,
  );
}

export async function revalidate(request: APIRequestContext) {
  const response = await request.post('/api/revalidate', {
    headers: { 'x-strapi-webhook-secret': 'playwright-only' },
  });
  expect(response.ok()).toBe(true);
}

export async function setScenario(
  request: APIRequestContext,
  scenario: string,
) {
  await changeCms(request, scenario);
  await revalidate(request);
}

// Кеш Next переживает перезапуск сервера. Сбрасываем данные предыдущего прогона.
export async function resetCms({ request }: { request: APIRequestContext }) {
  await setScenario(request, 'reset');
}
