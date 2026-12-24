import { describe, expect, it } from 'vitest';

import {
  type GlobalDataRaw,
  mapGlobalData,
} from '@/services/graphql/mappers/mapGlobalData';

describe('Ссылки меню', () => {
  type MenuItem = NonNullable<
    GlobalDataRaw['menuItems_connection']
  >['nodes'][number];
  const ordinary: MenuItem = {
    title: 'Задачи',
    order: 1,
    side: 'left',
    path: '/#tasks',
    isDisabled: false,
    isServiceLink: null,
    servicePage: null,
    children: [],
  };
  const published = {
    documentId: '123',
    slug: 'hearing-loss',
    title: 'Нарушение слуха',
    publishedAt: '2026-12-23T10:00:00.000Z',
  };

  function menu(servicePage: MenuItem['servicePage']) {
    const item = {
      ...ordinary,
      title: 'Слух',
      path: '/hearing',
      isServiceLink: true,
      servicePage,
    };
    return mapGlobalData({
      cta: null,
      footer: null,
      menuItems_connection: {
        nodes: [item, { ...ordinary, children: [item, null] }],
      },
    }).menuItems;
  }

  it('использует опубликованный slug на обоих уровнях и сохраняет ручные названия и якоря', () => {
    const link = { title: 'Слух', path: '/hearing-loss', isDisabled: false };
    expect(menu(published)).toEqual([
      { ...link, order: 1, side: 'left', children: [] },
      {
        title: 'Задачи',
        order: 1,
        side: 'left',
        path: '/#tasks',
        isDisabled: false,
        children: [link],
      },
    ]);
  });

  it.each([
    null,
    { ...published, publishedAt: null },
    { ...published, slug: null },
    { ...published, slug: '/bad' },
    { ...published, title: ' ' },
  ])(
    'скрывает недоступную услугу %o на обоих уровнях без возврата к старому адресу',
    (item) => {
      expect(menu(item)).toEqual([
        {
          title: 'Задачи',
          order: 1,
          side: 'left',
          path: '/#tasks',
          isDisabled: false,
          children: [],
        },
      ]);
    },
  );
});
