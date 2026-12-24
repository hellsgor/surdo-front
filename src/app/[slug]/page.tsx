import type { Metadata } from 'next';

import { notFound } from 'next/navigation';

import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString } from 'mdast-util-to-string';

import { Faq } from '@/components/widgets/Faq/Faq';
import { RelatedServices } from '@/components/widgets/RelatedServices/RelatedServices';
import { ServiceContent } from '@/components/widgets/ServiceContent/ServiceContent';
import { siteUrl } from '@/config/site';
import { strapiConfig } from '@/config/strapi';
import {
  getServicePage,
  getServicePages,
} from '@/services/graphql/getters/getServicePage';
import type { ServicePage } from '@/types/ServicePage';
import { getServiceBreadcrumbs } from '@/utils/serviceBreadcrumbs';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getServicePages()).map(({ slug }) => ({ slug }));
}

function excerpt(content: string) {
  const text = fromMarkdown(content)
    .children.map((block) =>
      toString(block, { includeHtml: false, includeImageAlt: false }),
    )
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length <= 160
    ? text
    : text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
}

function serviceDescription(service: ServicePage) {
  return (
    service.metaData?.documentDescription ||
    excerpt(service.content) ||
    service.title
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getServicePage((await params).slug);
  if (!service) notFound();
  const { title, slug, metaData, allowIndexing } = service;
  const description = serviceDescription(service);
  const url = siteUrl('/' + slug);
  const images = metaData?.ogImage
    ? [new URL(metaData.ogImage, strapiConfig.MEDIA_URL).href]
    : [];
  const social = {
    title: metaData?.documentTitle ?? title,
    description,
    images,
  };

  return {
    title: metaData?.documentTitle
      ? { absolute: metaData.documentTitle }
      : title,
    description,
    alternates: { canonical: url },
    robots: { index: allowIndexing, follow: true },
    openGraph: { ...social, type: 'website', url, locale: 'ru_RU' },
    twitter: {
      ...social,
      card: images.length ? 'summary_large_image' : 'summary',
    },
  };
}

function serviceSchema(service: ServicePage) {
  const url = siteUrl('/' + service.slug);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.title,
        description: excerpt(service.content) || service.title,
        provider: {
          '@type': 'Person',
          name: 'Полина Сторчевая',
          url: siteUrl('/'),
        },
        url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: getServiceBreadcrumbs(service).map(
          ({ label, href }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: label,
            item: href ? siteUrl(href) : url,
          }),
        ),
      },
    ],
  };
}

export default async function Service({ params }: Props) {
  const service = await getServicePage((await params).slug);
  if (!service) notFound();
  const items = await getServicePages();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceSchema(service)).replace(
            /</g,
            '\\u003c',
          ),
        }}
      />
      <ServiceContent service={service} />
      {service.faq && <Faq data={service.faq} />}
      <RelatedServices items={items} currentId={service.documentId} />
    </>
  );
}
