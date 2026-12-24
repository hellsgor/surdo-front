import { type APIRequestContext, expect, test } from '@playwright/test';

import { cmsURL, services } from './fixtures.mjs';

const site = 'http://localhost:3210';

async function setScenario(request: APIRequestContext, scenario: string) {
  expect((await request.post(cmsURL + '/scenario/' + scenario)).ok()).toBe(
    true,
  );
  const response = await request.post('/api/revalidate', {
    headers: { 'x-strapi-webhook-secret': 'playwright-only' },
  });
  expect(response.ok()).toBe(true);
}

// Кеш Next dev переживает перезапуск сервера. Сбрасываем данные предыдущего прогона.
test.beforeAll(async ({ request }) => {
  await setScenario(request, 'reset');
});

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
