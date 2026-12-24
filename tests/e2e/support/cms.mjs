import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

import { contactLinks, diplomas, homeFaq, services } from './fixtures.mjs';

const reviews = services.map(({ order }) => ({
  documentId: 'review-' + order,
  name: 'Автор ' + order,
  showOnMainPage: true,
  order,
  text: 'Отзыв о **занятиях**.',
}));

let published = services;
let shouldFailGraphQL = true;

function resolve(query, variables) {
  switch (query.match(/query\s+(\w+)/)?.[1]) {
    case 'GlobalData':
      return {
        menuItems_connection: {
          nodes: [
            {
              title: 'Обо мне',
              path: '/#about',
              side: 'right',
              order: 2,
              children: [],
            },
            {
              title: 'Контакты',
              path: '/#contacts',
              side: 'right',
              order: 3,
              children: [],
            },
            {
              title: 'Услуги',
              path: '/#tasks',
              side: 'left',
              order: 1,
              children: services.map(({ title, slug, documentId }) => ({
                title,
                path: '/old-' + slug,
                isServiceLink: true,
                servicePage:
                  published.find((item) => item.documentId === documentId) ??
                  null,
              })),
            },
          ],
        },
        cta: {
          title: { text: 'Записаться' },
          ...contactLinks,
        },
      };
    case 'MainPage':
      return {
        homePage: {
          hero: { title: { text: 'Логопед и сурдопедагог' } },
          tasks: {
            title: { text: 'С какими задачами я работаю' },
            servicePages_connection: { nodes: published.toReversed() },
          },
          about: {
            title: { text: 'Обо мне' },
            button: { label: 'Смотреть дипломы', href: null },
          },
          faq: { faqItems_connection: { nodes: [homeFaq] } },
          reviews: { title: { text: 'Отзывы' } },
        },
        dimples_connection: { nodes: diplomas },
        reviews_connection: { nodes: reviews },
      };
    case 'ServicePages':
      return {
        servicePages_connection: {
          nodes: published.toReversed(),
          pageInfo: { pageCount: 1 },
        },
      };
    case 'ServicePage':
      return {
        servicePages_connection: {
          nodes:
            variables.slug === 'cms-recovers'
              ? [{ ...services[0], slug: variables.slug }]
              : published.filter((service) => service.slug === variables.slug),
        },
      };
    default:
      throw new Error('Unknown GraphQL operation');
  }
}

createServer(async (req, res) => {
  if (req.method === 'POST' && req.url?.startsWith('/scenario/')) {
    switch (req.url) {
      case '/scenario/renamed':
        published = [
          { ...services[0], slug: 'hearing-loss' },
          ...services.slice(1),
        ];
        break;
      case '/scenario/unpublished':
        published = services.slice(1);
        break;
      case '/scenario/few':
        published = services.slice(0, 3);
        break;
      case '/scenario/single':
        published = services.slice(0, 1);
        break;
      case '/scenario/sticky-aside':
        published = [
          {
            ...services[0],
            content: Array(40).fill('Подробное описание занятия.').join('\n\n'),
            relatedArticles: services
              .map(({ title, slug }) => ({ label: title, href: '/' + slug }))
              .concat({ label: 'Последняя статья', href: '/dysarthria' }),
          },
          ...services.slice(1),
        ];
        break;
      case '/scenario/reset':
        published = services;
        shouldFailGraphQL = true;
        break;
      default:
        return res.writeHead(404).end();
    }
    return res.end('ok');
  }
  if (req.url?.split('?')[0] === '/uploads/example.png') {
    res.setHeader('Content-Type', 'image/png');
    return res.end(readFileSync('src/app/icon.png'));
  }
  if (req.url === '/health') return res.end('ok');
  if (req.url !== '/graphql' || req.method !== 'POST') {
    return res.writeHead(404).end();
  }
  let body = '';
  for await (const chunk of req) body += chunk;
  res.setHeader('Content-Type', 'application/json');
  try {
    const { query, variables } = JSON.parse(body);
    if (variables?.slug === 'cms-failure') return res.writeHead(503).end();
    if (variables?.slug === 'cms-recovers' && shouldFailGraphQL) {
      shouldFailGraphQL = false;
      return res.end(
        JSON.stringify({ errors: [{ message: 'Temporary error' }] }),
      );
    }
    res.end(JSON.stringify({ data: resolve(query, variables) }));
  } catch (error) {
    res
      .writeHead(400)
      .end(JSON.stringify({ errors: [{ message: error.message }] }));
  }
}).listen(4310, '127.0.0.1');
