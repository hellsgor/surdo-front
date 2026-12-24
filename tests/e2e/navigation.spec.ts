import { expect, test } from '@playwright/test';

import { resetCms } from './support/cms-scenario';

test.beforeAll(resetCms);

test('Ссылки в хедере заменяют якорь при переходе между секциями', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('link', { name: 'Обо мне' }).click();
  await expect(page).toHaveURL('/#about');
  await expect(page.locator('#about')).toBeInViewport();

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await nav.getByRole('link', { name: 'Контакты' }).click();
  await expect(page).toHaveURL('/#contacts');
  await expect(page.locator('#contacts')).toBeInViewport();
});

test('Меню ведёт на услуги на десктопе и мобильном', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('link', { name: 'Услуги' }).hover();
  await nav.getByRole('link', { name: 'Алалия' }).click();
  await expect(page).toHaveURL('/alalia');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Открыть меню' }).click();
  await page
    .getByRole('navigation', { name: 'Мобильная навигация' })
    .getByRole('link', { name: 'Дисграфия' })
    .click();
  await expect(page).toHaveURL('/dysgraphia');
  await expect(page.getByRole('dialog')).toBeHidden();
});
