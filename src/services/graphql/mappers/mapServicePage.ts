import type { RelatedArticle, ServicePage } from '@/types/ServicePage';
import type { ServicePageCard } from '@/types/components/ServicePageCard';

import type { ServicePageQuery } from '../generated/graphql';

type ServiceRaw = NonNullable<
  ServicePageQuery['servicePages_connection']
>['nodes'][number];

export function isServiceSlug(slug: string | null): slug is string {
  return !!slug && /^[\p{L}\p{N}_-]+$/u.test(slug);
}

export function mapServiceCard({
  documentId,
  title,
  slug,
  order,
}: Pick<ServiceRaw, 'documentId' | 'title' | 'slug'> & {
  order: number;
}): ServicePageCard[] {
  if (!title?.trim() || !isServiceSlug(slug)) return [];
  return [{ id: documentId, title: title.trim(), slug, order }];
}

function isArticleLink(href: string) {
  if (!/^(?:\/(?!\/)|https?:\/\/)/i.test(href) || href.includes('\\'))
    return false;
  return URL.canParse(href, 'https://example.org');
}

export function mapServicePage(raw: ServiceRaw): ServicePage | null {
  const { documentId, title, slug, content, metaData, relatedArticles } = raw;
  if (!title?.trim() || !isServiceSlug(slug)) return null;

  const articles: RelatedArticle[] = [];
  for (const item of relatedArticles ?? []) {
    const label = item?.label?.trim();
    const href = item?.href?.trim();
    if (label && href && isArticleLink(href)) articles.push({ label, href });
  }

  const faqItems =
    raw.faq_items_connection?.nodes.map(({ documentId, question, answer }) => ({
      id: documentId,
      question,
      answer,
    })) ?? [];

  return {
    faq: faqItems.length
      ? {
          faqItems,
          video: null,
        }
      : null,
    documentId,
    title: title.trim(),
    slug,
    content: content ?? '',
    allowIndexing: raw.allowIndexing === true,
    metaData: metaData && {
      documentTitle: metaData.documentTitle?.trim() || null,
      documentDescription: metaData.documentDescription?.trim() || null,
      ogImage: metaData.ogImage?.url ?? null,
    },
    relatedArticles: articles,
  };
}
