import { expect, test } from '@playwright/test';

import { resetCms } from './support/cms-scenario';

test.beforeAll(resetCms);

test('Хлебные крошки, Markdown и адаптивная сетка с боковой колонкой и без неё', async ({
  page,
}) => {
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (/Swiper Loop Warning|hydration failed/i.test(message.text()))
      warnings.push(message.text());
  });
  await page.goto('/hearing');
  for (const selector of ['body > header', 'main', '#contacts', 'footer']) {
    await expect(page.locator(selector)).toHaveCount(1);
  }
  const article = page.locator('article');
  await expect(article.locator('h2')).toHaveText('Важный раздел');
  await expect(article.locator('li')).toHaveCount(2);
  await expect(article.getByRole('link')).toHaveAttribute('href', '/zrr');
  const image = article.getByAltText('Пример занятия');
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  const aside = page.locator('aside');
  await expect(aside.getByRole('link')).toHaveAttribute('href', '/alalia');
  const faq = page.locator('#faq');
  await expect(page.locator('#faq h2')).toHaveText('Часто задаваемые вопросы');
  await expect(faq.locator('[inert] a')).toHaveAttribute('href', '/alalia');
  await faq
    .getByRole('button', { name: 'Как подготовиться к встрече?' })
    .click();
  await expect(faq.getByText('Запишите вопросы заранее.')).toBeVisible();
  await expect(
    faq.getByRole('link', { name: 'Читать статью' }),
  ).toHaveAttribute('href', '/alalia');
  const widthWithAside = (await article.boundingBox())!.width;
  for (const width of [1440, 1439, 1024, 992, 991, 768, 767, 375, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    const textBox = (await article.boundingBox())!;
    const sidebar = (await aside.boundingBox())!;
    if (width >= 992)
      expect(sidebar.x).toBeGreaterThan(textBox.x + textBox.width);
    else expect(sidebar.y).toBeGreaterThanOrEqual(textBox.y + textBox.height);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await aside.getByRole('link').click();
  await expect(page.locator('h1')).toHaveText('Алалия');
  await expect(aside).toHaveCount(0);
  await expect(faq).toHaveCount(0);
  await expect(article.locator('img')).toHaveCount(0);
  expect((await article.boundingBox())!.width).toBe(widthWithAside);
  const breadcrumbs = page.getByRole('navigation', { name: 'Хлебные крошки' });
  await expect(breadcrumbs.locator('[aria-current=page]')).toHaveText('Алалия');
  await breadcrumbs.getByRole('link', { name: 'Главная' }).click();
  await expect(page).toHaveURL('/');
  expect(warnings).toEqual([]);
});
