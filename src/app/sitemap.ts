import type { MetadataRoute } from 'next';

import { siteUrl } from '@/config/site';
import { getServicePages } from '@/services/graphql/getters/getServicePage';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServicePages();
  return [
    { url: siteUrl('/') },
    ...services
      .filter(({ allowIndexing }) => allowIndexing)
      .map(({ slug }) => ({ url: siteUrl('/' + slug) })),
  ];
}
