export const site = 'http://localhost:3210';
export const cmsURL = 'http://127.0.0.1:4310';
export const services = [
  ['hearing', 'Нарушение слуха'],
  ['cochlear', 'После кохлеарной имплантации'],
  ['zrr', 'Задержка речевого развития'],
  ['alalia', 'Алалия'],
  ['pronunciation', 'Трудности произношения звуков'],
  ['dysgraphia', 'Дисграфия'],
].map(([slug, title], order) => ({
  documentId: 'service-' + order,
  order,
  slug,
  title,
  publishedAt: '2025-01-01T00:00:00.000Z',
  allowIndexing: order === 0,
  metaData: {
    documentTitle: title + ' – Полина Сторчевая',
    documentDescription: 'Описание услуги «' + title + '»',
  },
  content:
    order === 0
      ? '# Важный раздел\n\nПервый абзац.\n\n![Пример занятия](/uploads/example.png)\n\n- Первый пункт\n- [Второй пункт](/zrr)'
      : 'Описание занятия «' + title + '».',
  faq_items_connection: {
    nodes:
      order === 0
        ? [
            {
              documentId: 'faq-1',
              question: 'Как подготовиться к встрече?',
              answer: 'Запишите вопросы заранее.\n\n[Читать статью](/alalia)',
            },
          ]
        : [],
  },
  relatedArticles:
    order === 0 ? [{ label: 'Читать статью', href: '/alalia' }] : [],
}));
