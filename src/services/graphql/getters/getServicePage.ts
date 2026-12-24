import { cache } from 'react';

import type { ServicePageCard } from '@/types/components/ServicePageCard';

import { client } from '../client';
import type { ServicePageQuery, ServicePagesQuery } from '../generated/graphql';
import {
  isServiceSlug,
  mapServiceCard,
  mapServicePage,
} from '../mappers/mapServicePage';
import { servicePageQuery, servicePagesQuery } from '../queries/servicePages';

export const getServicePage = cache(async (slug: string) => {
  if (!isServiceSlug(slug)) return null;
  const data = await client<ServicePageQuery>(servicePageQuery, { slug });
  if (!data.servicePages_connection)
    throw new Error('Missing service response');
  const [service] = data.servicePages_connection.nodes;
  return service ? mapServicePage(service) : null;
});

export async function getServicePages() {
  const services: (ServicePageCard & { allowIndexing: boolean })[] = [];
  let page = 1;
  let pageCount: number;
  do {
    const data = await client<ServicePagesQuery>(servicePagesQuery, { page });
    const connection = data.servicePages_connection;
    if (!connection) throw new Error('Missing services response');
    for (const node of connection.nodes) {
      const [card] = mapServiceCard(node);
      if (card)
        services.push({ ...card, allowIndexing: node.allowIndexing === true });
    }
    pageCount = connection.pageInfo.pageCount;
    page++;
  } while (page <= pageCount);
  return services;
}
