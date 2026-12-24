import Link from 'next/link';

import clsx from 'clsx';

import type { ServicePageCard } from '@/types/components/ServicePageCard';

import { Icon } from '../Icon';
import styles from './ServiceCard.module.scss';

type Props = {
  data: ServicePageCard;
  mobileLayout?: 'card' | 'row';
  className?: string;
};

export function ServiceCard({
  data: { title, slug },
  mobileLayout = 'card',
  className,
}: Props) {
  return (
    <div
      className={clsx(
        styles.serviceCard,
        mobileLayout === 'row' && styles.row,
        className,
      )}
    >
      <Link href={`/${slug}`} className={styles.link}>
        <div className={styles.wave} aria-hidden="true" />
        <h3 className={styles.title}>{title}</h3>
        <div className={styles.more}>
          <span>Подробнее</span>
          <Icon name="arrow-right" size="1em" />
        </div>
      </Link>
    </div>
  );
}
