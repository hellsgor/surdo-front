import { expect, test } from '@playwright/test';

import { resetCms } from './support/cms-scenario';
import { services } from './support/fixtures.mjs';

test.beforeAll(resetCms);

test('Главная сохраняет карточки услуг, порядок, волну, hover и отзывы', async ({
  page,
  browserName,
}) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Сурдопедагог и логопед – Полина Сторчевая');
  await expect(page.locator('h1')).toHaveText('Логопед и сурдопедагог');
  const cards = page.locator('#tasks a');
  await expect(page.locator('#faq h2')).toHaveText('Часто задаваемые вопросы');
  await expect(cards.locator('h3')).toHaveText(
    services.map((item) => item.title),
  );
  for (const [i, item] of services.entries()) {
    await expect(cards.nth(i)).toHaveAttribute('href', '/' + item.slug);
  }
  const card = cards.first();
  const wave = card.locator('div').first();
  await expect(wave).toHaveCSS('background-image', /image\/svg/);
  await card.hover();
  await expect(card.locator('h3')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(card.getByText('Подробнее').locator('..')).toHaveCSS(
    'opacity',
    '1',
  );
  await expect(wave).not.toHaveCSS('transform', 'none');
  const reviews = page.locator('#reviews');
  await expect(reviews.locator('.swiper-slide')).toHaveCount(6);
  const active = reviews.locator('.swiper-slide-active');
  const initial = await active.innerText();
  await reviews.getByRole('button', { name: 'Следующий отзыв' }).click();
  await expect(active).not.toHaveText(initial);
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(wave).toBeHidden();
  await expect(card.getByText('Подробнее')).toBeHidden();
  await card.focus();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(cards.nth(1)).toBeFocused();
  await expect(cards.nth(1).locator('..')).toHaveCSS('outline-style', 'solid');
  await card.click();
  await expect(page).toHaveURL('/hearing');
});
