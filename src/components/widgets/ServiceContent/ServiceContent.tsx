import { Container, PageWithAside } from '@/components/layout';
import { Breadcrumbs } from '@/components/ui';
import { RichText } from '@/components/ui/RichText/RichText';
import type { ServicePage } from '@/types/ServicePage';
import { getServiceBreadcrumbs } from '@/utils/serviceBreadcrumbs';
import { nobr } from '@/utils/typography';

import styles from './ServiceContent.module.scss';
import { RelatedArticles } from './components/RelatedArticles/RelatedArticles';

type Props = { service: ServicePage };

export function ServiceContent({ service }: Props) {
  const { title, content, relatedArticles } = service;

  return (
    <Container className={styles.serviceContent}>
      <Breadcrumbs items={getServiceBreadcrumbs(service)} />
      <h1>{nobr(title)}</h1>
      <PageWithAside
        aside={
          relatedArticles.length > 0 ? (
            <RelatedArticles items={relatedArticles} />
          ) : null
        }
      >
        <article>
          <RichText variant="article">{content}</RichText>
        </article>
      </PageWithAside>
    </Container>
  );
}
