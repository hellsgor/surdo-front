import Link from 'next/link';

import { Icon } from '@/components/ui';
import type { RelatedArticle } from '@/types/ServicePage';
import { nobr } from '@/utils/typography';

import styles from './RelatedArticles.module.scss';

type Props = { items: RelatedArticle[] };

export function RelatedArticles({ items }: Props) {
  return (
    <div className={styles.relatedArticles}>
      <h2>Статьи по теме</h2>
      <ul role="list">
        {items.map(({ label, href }) => (
          <li key={href}>
            <Link href={href}>
              <Icon name="arrow-right" size="1.25em" />
              {nobr(label)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
