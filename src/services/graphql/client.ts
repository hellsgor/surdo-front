import { unstable_cache } from 'next/cache';

import { strapiConfig } from '@/config/strapi';

import { handleGraphQLResponse } from './lib/handleGraphQLResponse';

async function fetchGraphQL(
  apiUrl: string,
  query: string,
  variables?: Record<string, unknown>,
) {
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const result = await response.json();
    handleGraphQLResponse(result);
    return result.data as unknown;
  } catch (error) {
    console.error(`GraphQL fetch error [${apiUrl}]:`, error);
    throw error;
  }
}

const getCachedGraphQL = unstable_cache(fetchGraphQL, ['strapi-graphql'], {
  tags: ['strapi'],
  revalidate: 300,
});

export async function client<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  return (await getCachedGraphQL(strapiConfig.API_URL, query, variables)) as T;
}
