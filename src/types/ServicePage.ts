import type { Faq } from './widgets/Faq';

export interface RelatedArticle {
  label: string;
  href: string;
}

export interface ServicePage {
  documentId: string;
  title: string;
  slug: string;
  content: string;
  faq: Faq | null;
  metaData: {
    documentTitle: string | null;
    documentDescription: string | null;
    ogImage: string | null;
  } | null;
  allowIndexing: boolean;
  relatedArticles: RelatedArticle[];
}
