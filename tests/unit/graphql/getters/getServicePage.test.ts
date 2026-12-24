import { describe, expect, it, vi } from 'vitest';

import { client } from '@/services/graphql/client';
import { getServicePages } from '@/services/graphql/getters/getServicePage';
import { servicePagesQuery } from '@/services/graphql/queries/servicePages';

vi.mock('@/services/graphql/client', () => ({ client: vi.fn() }));

describe('getServicePages', () => {
  it('загружает обе страницы и сохраняет настройки индексации услуг', async () => {
    const first = {
      documentId: 'first-service',
      slug: 'hearing',
      title: 'Нарушение слуха',
      order: 0,
      allowIndexing: true,
    };
    const second = {
      documentId: 'second-service',
      slug: 'alalia',
      title: 'Алалия',
      order: 1,
      allowIndexing: false,
    };
    vi.mocked(client)
      .mockResolvedValueOnce({
        servicePages_connection: { nodes: [first], pageInfo: { pageCount: 2 } },
      })
      .mockResolvedValueOnce({
        servicePages_connection: {
          nodes: [second],
          pageInfo: { pageCount: 2 },
        },
      });

    await expect(getServicePages()).resolves.toEqual([
      {
        id: first.documentId,
        slug: first.slug,
        title: first.title,
        order: 0,
        allowIndexing: true,
      },
      {
        id: second.documentId,
        slug: second.slug,
        title: second.title,
        order: 1,
        allowIndexing: false,
      },
    ]);
    expect(client).toHaveBeenCalledTimes(2);
    expect(client).toHaveBeenNthCalledWith(1, servicePagesQuery, { page: 1 });
    expect(client).toHaveBeenNthCalledWith(2, servicePagesQuery, { page: 2 });
  });
});
