import { expect, test } from '@playwright/test';

import { resetCms } from './support/cms-scenario';
import { services } from './support/fixtures.mjs';

test.beforeAll(resetCms);

test('Слайдер поддерживает точки, клавиатуру, переходы и мобильное перелистывание', async ({
  page,
}) => {
  await page.goto('/hearing');
  const carousel = page.locator('#related-services');
  const next = carousel.getByRole('button', { name: 'Следующая услуга' });
  const active = carousel.locator('.swiper-slide-active h3');
  await expect(active).toHaveText(services[1].title);
  await expect(carousel.locator('button')).toHaveCount(1);
  // Swiper сбрасывает duration после завершения каждого перехода.
  const settle = () =>
    expect(carousel.locator('.swiper-wrapper')).toHaveCSS(
      'transition-duration',
      '0s',
    );
  const dots = carousel.locator('.swiper-pagination-bullet');
  await expect(dots).toHaveCount(5);
  await next.click();
  await expect(active).toHaveText(services[2].title);
  await settle();
  await next.press('ArrowLeft');
  await expect(active).toHaveText(services[1].title);
  await settle();
  await dots.last().click();
  await expect(active).toHaveText(services[5].title);
  await settle();
  await next.click();
  await expect(active).toHaveText(services[1].title);
  await settle();

  await page.setViewportSize({ width: 375, height: 812 });
  const slide = carousel.locator('.swiper-slide-active a');
  await expect(slide.locator('div').first()).toBeVisible();
  await slide.scrollIntoViewIfNeeded();
  const box = (await slide.boundingBox())!;
  expect(box.height).toBeGreaterThan(200);
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.9, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.1, y, { steps: 12 });
  await page.mouse.up();
  await expect(active).toHaveText(services[2].title);
  await settle();
  await slide.click();
  await expect(page).toHaveURL('/zrr');
});

test('Tab после кнопки «Следующая услуга» последовательно фокусирует видимые карточки', async ({
  page,
  browserName,
}) => {
  await page.goto('/hearing');
  const carousel = page.locator('#related-services');
  await expect(carousel.locator('.swiper-initialized')).toBeVisible();
  const next = carousel.getByRole('button', { name: 'Следующая услуга' });
  await next.focus();
  for (const item of services.slice(1)) {
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    const card = carousel.locator('a[href="/' + item.slug + '"]');
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport({ ratio: 0.98 });
    await expect(card.locator('..')).toHaveCSS('outline-style', 'solid');
  }
});

test('На широком экране лента выходит за контейнер, активная карточка выровнена по заголовку', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 960 });
  await page.goto('/hearing');
  const section = page.locator('#related-services');
  const active = section.locator('.swiper-slide-active a');
  await expect(active).toBeVisible();
  await active.scrollIntoViewIfNeeded();
  const left = (await section.locator('h2').boundingBox())!.x;
  const offset = async () => Math.abs((await active.boundingBox())!.x - left);
  await expect.poll(offset).toBeLessThan(1);
  const cards = section.locator('a');
  await expect(cards.last()).toBeInViewport();
  await section.getByRole('button', { name: 'Следующая услуга' }).click();
  await expect(active).toHaveAttribute('href', '/zrr');
  await expect.poll(offset).toBeLessThan(1);
  await expect(cards.first()).toBeInViewport();
  expect((await cards.first().boundingBox())!.x).toBeLessThan(left);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(1920);
});
