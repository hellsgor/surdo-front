import { expect, test } from '@playwright/test';

import { resetCms } from './support/cms-scenario';
import {
  contactLinks,
  diplomas,
  homeFaq,
  services,
} from './support/fixtures.mjs';

test.beforeAll(resetCms);

test('Кнопки записи ведут на адреса Telegram и VK из CMS', async ({ page }) => {
  for (const path of ['/', '/' + services[0].slug]) {
    await page.goto(path);
    const contacts = page.locator('#contacts');
    for (const { label, href } of Object.values(contactLinks)) {
      await expect(contacts.getByRole('link', { name: label })).toHaveAttribute(
        'href',
        href,
      );
    }
  }
});

test.describe('Согласие на cookie', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Баннер закрывается после принятия и не возвращается после перезагрузки', async ({
    page,
  }) => {
    await page.goto('/');
    const banner = page.getByRole('region', {
      name: 'Согласие на использование cookie',
    });
    await expect(banner).toBeVisible({ timeout: 10_000 });
    await banner.getByRole('button', { name: 'Хорошо' }).click();
    await expect(banner).toBeHidden();
    expect(await page.context().cookies()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'cookie_consent', value: '1' }),
      ]),
    );

    // Проверяем отсутствие баннера и после задержки его показа.
    await page.clock.install();
    await page.reload();
    await page.clock.fastForward(5_000);
    await expect(banner).toBeHidden();
  });
});

test('Ответ FAQ раскрывается и сворачивается с клавиатуры', async ({
  page,
}) => {
  await page.goto('/');
  const faq = page.locator('#faq');
  const question = faq.getByRole('button', { name: homeFaq.question });
  const answer = faq.getByText(homeFaq.answer, { exact: true });
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await question.press('Enter');
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expect(answer).toBeVisible();
  await question.press('Space');
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await expect(
    faq.locator('[aria-hidden="true"][inert]').filter({
      has: page.getByText(homeFaq.answer, { exact: true }),
    }),
  ).toHaveCount(1);
});

test('Галерея дипломов перелистывается и закрывается по Escape', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Смотреть дипломы' }).click();

  const gallery = page.getByRole('dialog', { name: 'Lightbox' });
  const currentSlide = gallery.getByRole('group');
  await expect(
    currentSlide.getByRole('img', { name: diplomas[0].Title }),
  ).toBeVisible();
  await gallery.getByRole('button', { name: 'Next' }).click();
  await expect(
    currentSlide.getByRole('img', { name: diplomas[1].Title }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(gallery).toBeHidden();
});
