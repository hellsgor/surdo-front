import { expect, test } from '@playwright/test';

import { resetCms } from './support/cms-scenario';
import { services, site } from './support/fixtures.mjs';

test.beforeAll(resetCms);

test('Все опубликованные страницы доступны без JavaScript и содержат метаданные', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    for (const service of services) {
      const path = '/' + service.slug;
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(service.title);
      await expect(page.locator('article')).not.toBeEmpty();
      await expect(page.locator('main a:has(h3) h3')).toHaveText(
        services.filter((s) => s.slug !== service.slug).map((s) => s.title),
      );
      await expect(page).toHaveTitle(service.metaData.documentTitle);
      await expect(page.locator('meta[name=description]')).toHaveAttribute(
        'content',
        service.metaData.documentDescription,
      );
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        site + path,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        site + path,
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
      const robots = page.locator('meta[name=robots]');
      if (service.allowIndexing)
        await expect(robots).not.toHaveAttribute('content', /noindex/);
      else await expect(robots).toHaveAttribute('content', /noindex,\s*follow/);
      const data = (
        await page
          .locator('script[type="application/ld+json"]')
          .allTextContents()
      ).flatMap((text) => {
        const json = JSON.parse(text);
        return json['@graph'] ?? json;
      });
      expect(data).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ '@type': 'Service', name: service.title }),
          expect.objectContaining({
            '@type': 'BreadcrumbList',
            itemListElement: expect.arrayContaining([
              expect.objectContaining({ name: service.title }),
            ]),
          }),
        ]),
      );
    }
  } finally {
    await page.close();
  }
});

test('HTTP-статусы, robots и sitemap', async ({ request }) => {
  expect((await request.get('/unknown')).status()).toBe(404);
  expect((await request.get('/cms-failure')).status()).toBe(500);
  expect((await request.get('/cms-recovers')).status()).toBe(500);
  expect((await request.get('/cms-recovers')).status()).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toContain(
    site + '/sitemap.xml',
  );
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain(site + '/hearing');
  expect(sitemap).not.toContain('/cochlear');
});
