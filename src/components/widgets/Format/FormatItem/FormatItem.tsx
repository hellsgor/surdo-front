import Image from 'next/image';

import type { FormatItem as FormatItemType } from '@/types/components/FormatItem';
import { nobr } from '@/utils/typography';

import styles from './FormatItem.module.scss';

type Props = {
  data: FormatItemType;
};

export function FormatItem({ data: { title, description, icon } }: Props) {
  return (
    <div className={styles.item}>
      <div className={styles.header}>
        <Image
          className={styles.icon}
          src={icon.url}
          alt={icon.alt ?? ''}
          width={32}
          height={32}
        />
        <h3 className={styles.title}>{nobr(title)}</h3>
      </div>
      <p className={styles.description}>{nobr(description)}</p>
    </div>
  );
}
