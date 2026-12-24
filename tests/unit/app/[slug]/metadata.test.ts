import { afterEach, describe, expect, it, vi } from 'vitest';

import { generateMetadata } from '@/app/[slug]/page';
import { getServicePage } from '@/services/graphql/getters/getServicePage';

vi.mock('@/services/graphql/getters/getServicePage', () => ({
  getServicePage: vi.fn(),
}));

const service = {
  documentId: '123',
  title: 'Занятия',
  slug: 'example',
  content:
    '## О занятиях\n\n**Описание** [услуги](/example).\n\n![Фото](/uploads/photo.jpg)',
  faq: null,
  relatedArticles: [],
  allowIndexing: false,
  metaData: null,
};

const params = Promise.resolve({ slug: service.slug });

describe('Метаданные страницы услуги', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('оставляет шаблон заголовка layout и получает описание из Markdown', async () => {
    vi.stubEnv('SITE_URL', 'https://example.org');
    vi.mocked(getServicePage).mockResolvedValueOnce(service);
    expect(await generateMetadata({ params })).toMatchObject({
      title: service.title,
      description: 'О занятиях Описание услуги.',
      alternates: { canonical: 'https://example.org/example' },
      robots: { index: false, follow: true },
    });
  });

  it('разделяет адрес сайта и адрес медиа CMS', async () => {
    vi.stubEnv('SITE_URL', 'https://example.org/');
    const title = 'Занятия — Полина Сторчевая';
    vi.mocked(getServicePage).mockResolvedValueOnce({
      ...service,
      allowIndexing: true,
      metaData: {
        documentTitle: title,
        documentDescription: 'Описание занятий',
        ogImage: '/uploads/share.jpg',
      },
    });
    const images = ['http://localhost:1337/uploads/share.jpg'];
    expect(await generateMetadata({ params })).toMatchObject({
      title: { absolute: title },
      description: 'Описание занятий',
      robots: { index: true, follow: true },
      openGraph: { url: 'https://example.org/example', images },
      twitter: { card: 'summary_large_image', images },
    });
  });
});
