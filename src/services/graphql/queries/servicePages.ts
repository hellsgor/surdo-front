export const servicePageQuery = /* GraphQL */ `
  query ServicePage($slug: String!) {
    servicePages_connection(
      filters: { slug: { eq: $slug } }
      status: PUBLISHED
      pagination: { limit: 1 }
    ) {
      nodes {
        documentId
        title
        slug
        content
        faq_items_connection(pagination: { limit: 100 }) {
          nodes {
            documentId
            question
            answer
          }
        }
        allowIndexing
        metaData {
          documentTitle
          documentDescription
          ogImage {
            url
          }
        }
        relatedArticles {
          label
          href
        }
      }
    }
  }
`;

export const servicePagesQuery = /* GraphQL */ `
  query ServicePages($page: Int!) {
    servicePages_connection(
      status: PUBLISHED
      pagination: { page: $page, pageSize: 100 }
      sort: ["order:asc", "slug:asc"]
    ) {
      nodes {
        documentId
        title
        slug
        order
        allowIndexing
      }
      pageInfo {
        pageCount
      }
    }
  }
`;
