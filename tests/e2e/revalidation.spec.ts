import { expect, test } from '@playwright/test';

import {
  changeCms,
  resetCms,
  revalidate,
  setScenario,
} from './support/cms-scenario';
import { services, site } from './support/fixtures.mjs';

test.beforeAll(resetCms);

test('Вебхук обновляет ссылки и состояние меню, sitemap и слайдера', async ({
  page,
  request,
}) => {
  const oldPath = '/hearing';
  const newPath = '/hearing-loss';
  const oldUrl = site + oldPath;
  const newUrl = site + newPath;
  const readSitemap = async () => (await request.get('/sitemap.xml')).text();
  const homeCard = (path: string) => page.locator(`#tasks a[href="${path}"]`);
  const menuLinks = (path: string) => page.locator(`header a[href="${path}"]`);

  await page.goto('/');
  await expect(homeCard(oldPath)).toHaveCount(1);
  await expect(menuLinks(oldPath)).toHaveCount(2);
  expect((await request.get(oldPath)).status()).toBe(200);
  expect(await readSitemap()).toContain(oldUrl + '</loc>');

  try {
    await changeCms(request, 'renamed');
    const rejected = await request.post('/api/revalidate', {
      headers: { 'x-strapi-webhook-secret': 'wrong' },
    });
    expect(rejected.status()).toBe(401);
    await page.reload();
    await expect(homeCard(oldPath)).toHaveCount(1);
    await expect(menuLinks(oldPath)).toHaveCount(2);
    expect((await request.get(oldPath)).status()).toBe(200);
    expect(await readSitemap()).toContain(oldUrl + '</loc>');

    await revalidate(request);
    expect((await request.get(oldPath)).status()).toBe(404);
    expect((await request.get(newPath)).status()).toBe(200);
    await page.reload();
    await expect(homeCard(newPath)).toHaveCount(1);
    await expect(menuLinks(newPath)).toHaveCount(2);
    await expect(page.locator(`a[href="${oldPath}"]`)).toHaveCount(0);
    const sitemap = await readSitemap();
    expect(sitemap).toContain(newUrl + '</loc>');
    expect(sitemap).not.toContain(oldUrl + '</loc>');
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
