import { describe, expect, it } from 'vitest';

import {
  mapServiceCard,
  mapServicePage,
} from '@/services/graphql/mappers/mapServicePage';

const service = {
  documentId: '123',
  title: 'Нарушение слуха',
  slug: 'hearing',
  order: 5,
  allowIndexing: null,
  metaData: null,
  content: null,
  faq_items_connection: null,
  relatedArticles: null,
};

describe('Мапперы услуг', () => {
  it('сохраняет идентификатор, порядок и название карточки', () => {
    expect(mapServiceCard(service)).toEqual([
      { id: '123', title: 'Нарушение слуха', slug: 'hearing', order: 5 },
    ]);
  });

  it.each([
    { slug: null },
    { slug: '../bad' },
    { slug: 'a/b' },
    { title: '  ' },
    { title: null },
  ])('исключает невалидную услугу %o', (invalid) => {
    const raw = { ...service, ...invalid };
    expect(mapServiceCard(raw)).toEqual([]);
    expect(mapServicePage(raw)).toBeNull();
  });

  it('по умолчанию отключает индексацию и нормализует пустые поля', () => {
    expect(mapServicePage(service)).toMatchObject({
      allowIndexing: false,
      relatedArticles: [],
      content: '',
    });
    expect(
      mapServicePage({ ...service, allowIndexing: true })?.allowIndexing,
    ).toBe(true);
  });

  it('оставляет внутренние пути и HTTP(S)-ссылки в порядке редактора', () => {
    const valid = [
      { label: 'Вторая статья', href: '/articles/2' },
      { label: 'Первая статья', href: 'https://example.org/first' },
      { label: 'Архив', href: 'http://example.org/' },
    ];
    const page = mapServicePage({
      ...service,
      relatedArticles: [
        valid[0],
        { label: 'Опасная ссылка', href: 'javascript:alert(1)' },
        { label: 'Без протокола', href: '//example.org' },
        valid[1],
        { label: '  ', href: '/empty' },
        null,
        { label: 'Нет адреса', href: '' },
        valid[2],
      ],
    });
    expect(page?.relatedArticles).toEqual(valid);
  });
});
