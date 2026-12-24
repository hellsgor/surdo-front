const globalDataQuery = /* GraphQL */ `
  query GlobalData($filters: MenuItemFiltersInput) {
    menuItems_connection(filters: $filters, pagination: { limit: 100 }) {
      nodes {
        title
        order
        side
        path
        isDisabled
        isServiceLink
        servicePage {
          documentId
          slug
          title
          publishedAt
        }
        children(pagination: { limit: 100 }) {
          path
          title
          isDisabled
          isServiceLink
          servicePage {
            documentId
            slug
            title
            publishedAt
          }
        }
      }
    }
    cta {
      image {
        desktop {
          url
        }
        mobile {
          url
        }
        alt
      }
      text
      tgLink {
        href
        label
        leftText
        rightText
      }
      title {
        colored
        text
      }
      vkLink {
        href
        label
        leftText
        rightText
      }
    }
    footer {
      copyRight
      privacy {
        href
        label
        leftText
        rightText
      }
      createdByWhom {
        href
        label
        leftText
        rightText
      }
    }
  }
`;

export default globalDataQuery;
