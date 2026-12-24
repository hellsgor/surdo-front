<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Проект: surdo-front

Персональный сайт Полины — логопеда и сурдопедагога. SEO + конверсия в Telegram / VK.

## Стек

- **Next.js 16** — App Router, SSG
- **React 19** + React Compiler (`reactCompiler: true`)
- **SCSS (sass)** — модули `.module.scss` для компонентов
- **stylelint** (`stylelint-config-recommended-scss` + `stylelint-config-clean-order`) — линт SCSS
- **modern-normalize** — нормализация стилей
- **clsx** — условные классы
- **SVG-спрайт** — `Icon` и `IconsSprite` из `@/components/ui`
- **React Aria Components** — только для сложных интерактивных элементов (аккордеон, модалка)
- **GraphQL** + **`@graphql-codegen`** — типизированный клиент к Strapi
- **Strapi v5** — соседний репозиторий `../surdo_cms`, GraphQL

Инструкция по запуску и работе со страницами услуг находится в [README.md](README.md).

## Дизайн

- Акцент: оранжевый `#EF6424`; палитра в `src/scss/colors.scss` (`:root`)
- Шрифты: PT Sans (текст) + Marmelad (заголовки), `next/font/google` в `layout.tsx`
- Брейкпоинты: Desktop ≥1440px, Tablet 768–1439px, Mobile <768px (от 375px), Wide >1920px
- Типографика: `fluid()` миксин с `mvw()`/`tvw()`/`rem()` в `src/scss/typography.scss`

## Структура

```
src/
  app/             — App Router (главная, [slug], layout, API)
  components/
    core/          — ResponsiveImage, Lightbox
    layout/        — Header, Container, CtaWidget, Footer, CookieBanner
    widgets/       — секции страниц (Hero, About, Reviews и другие)
    ui/            — абстрактные переиспользуемые (Button и т.д.)
  config/
    strapi.ts      — URL Strapi, toAbsoluteUrl()
  scss/
    globals.scss   — точка входа
    colors.scss    — CSS-переменные (:root)
    typography.scss— типографика
    vars.scss      — переменные ($br-desk, $br-desk-max, easings…)
    functions.scss — rem(), mvw(), tvw(), dvw(), dvw-lg()
    mixins.scss    — fluid(), tab-only, m-only, hover, bp-from…
  services/
    graphql/
      queries/     — .ts-файлы с gql-запросами (источник для codegen)
      generated/   — graphql.ts (авто, не редактировать)
      getters/     — async fetch-функции (getGlobalData, getMainPageData…)
      mappers/     — raw GraphQL → доменные типы
      lib/         — handleGraphQLResponse и вспомогательные
      client.ts    — GraphQL-клиент с кешем успешных ответов
  types/
    primitives/    — Image, Icon, Link, Tag, ColoredText, Bullet
    components/    — Advantage, FaqItem, MenuItem, Review…
    widgets/       — About, Cta, Faq, Footer, Hero, Reviews, Tasks…
    GlobalData.ts  — тип ответа getGlobalData
    MainPage.ts    — тип ответа getMainPageData
  utils/
    typography.ts  — nobr() и другие текстовые утилиты
```

## Структура `<body>`

```
<body>
  ├── <IconsSprite />
  └── <ModalProvider>
        ├── <Header />
        ├── <main>{children}</main>
        ├── <CtaWidget />
        ├── <Footer />
        └── <CookieBanner />
```

## Слой данных

1. Запросы — `src/services/graphql/queries/*.ts` (gql-строки)
2. Типы — генерируются в `src/services/graphql/generated/graphql.ts` командой `yarn codegen`
3. Геттеры — `getters/*.ts` вызывают `client()`, применяют мапперы и возвращают доменные данные
4. Маперы — `mappers/*.ts` преобразуют сырые данные в доменные типы из `src/types/`
5. Клиент кеширует проверенные ответы на пять минут с тегом `strapi`. Вебхук `POST /api/revalidate` проверяет серверный секрет и обновляет кеш данных, страниц и sitemap.

## Правила

- Используй `Icon` из `@/components/ui`. Новые SVG добавляй в `src/assets/icons/` и запускай `yarn icons`. Файл `src/components/ui/Icon/index.tsx` генерируется автоматически.
- CTA: только прямые ссылки на Telegram и VK. Форм нет.
- Только light тема (`color-scheme: light`).
- Без Tailwind, без HeroUI.
- Цвета в SCSS — только через `var(--*)` из `colors.scss`. Named colors (`red`, `blue`) запрещены (`color-named: never`). Хардкод-хексы — только в исключительных случаях.
- Порядок в SCSS-блоке: сначала declarations, потом `@include`/`@media` (enforced через `order/order`).
- Адаптив — через миксины `@include tab-only`/`m-only` + `tvw()`/`mvw()`, не сырые `@media`.
- Все десктопные px-значения — только через `rem()` (например `rem(24px)`), не сырые пиксели. Это обеспечивает пропорциональное масштабирование на вьюпортах >1920px.
- `@include fluid($prop, $desk, $mob, $tab)` — основной миксин для адаптивных свойств; десктопное значение передаётся в px, `rem()` применяется внутри автоматически.
- `yarn lint` запускает ESLint + stylelint; `yarn codegen` — после изменения gql-запросов.
