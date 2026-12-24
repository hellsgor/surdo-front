import { expect, test } from '@playwright/test';

import { resetCms, setScenario } from './support/cms-scenario';
import { services, site } from './support/fixtures.mjs';

test.beforeAll(resetCms);

test('Вебхук обновляет ссылки и состояние меню, sitemap и слайдера', async ({
  page,
  request,
}) => {
  expect(
    (
      await request.post('/api/revalidate', {
        headers: { 'x-strapi-webhook-secret': 'wrong' },
      })
    ).status(),
  ).toBe(401);
  try {
    await setScenario(request, 'renamed');
    expect((await request.get('/hearing')).status()).toBe(404);
    await page.goto('/');
    await expect(page.locator('#tasks a[href="/hearing-loss"]')).toHaveCount(1);
    await expect(page.locator('header a[href="/hearing-loss"]')).toHaveCount(2);
    await expect(page.locator('a[href="/hearing"]')).toHaveCount(0);
    expect(await (await request.get('/sitemap.xml')).text()).toContain(
      site + '/hearing-loss',
    );
    await page.goto('/alalia');
    await expect(
      page.locator('#related-services a[href="/hearing-loss"]'),
    ).toHaveCount(1);
    await setScenario(request, 'unpublished');
    expect((await request.get('/hearing-loss')).status()).toBe(404);
    await page.goto('/');
    await expect(page.locator('body > header')).not.toContainText(
      services[0].title,
    );
    await setScenario(request, 'few');
    await page.goto('/hearing');
    const carousel = page.locator('#related-services');
    await expect(carousel.locator('a')).toHaveCount(2);
    const next = carousel.getByRole('button', { name: 'Следующая услуга' });
    await expect(next).toBeHidden();
    await expect(carousel.locator('.swiper-pagination')).toBeHidden();
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(next).toBeVisible();
    await setScenario(request, 'single');
    await page.reload();
    await expect(page.locator('h1')).toHaveText(services[0].title);
    await expect(carousel).toHaveCount(0);
  } finally {
    await setScenario(request, 'reset');
  }
});
