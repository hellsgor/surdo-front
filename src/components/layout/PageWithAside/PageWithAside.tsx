import type { ReactNode } from 'react';

import clsx from 'clsx';

import styles from './PageWithAside.module.scss';

type Props = {
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
};

export function PageWithAside({ children, aside, className }: Props) {
  return (
    <div className={clsx(styles.pageWithAside, className)}>
      <div>{children}</div>
      {aside && <aside className={styles.aside}>{aside}</aside>}
    </div>
  );
}
