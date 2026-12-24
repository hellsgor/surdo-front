import Link from 'next/link';

import clsx from 'clsx';

import styles from './Breadcrumbs.module.scss';

type Props = {
  items: { label: string; href?: string }[];
  className?: string;
};

export function Breadcrumbs({ items, className }: Props) {
  if (!items.length) return null;

  return (
    <nav
      aria-label="Хлебные крошки"
      className={clsx(styles.breadcrumbs, className)}
    >
      <ol>
        {items.map(({ label, href }, index) => {
          const current = index === items.length - 1;

          return (
            <li key={href ?? label}>
              {index > 0 && <span aria-hidden="true">/</span>}
              {href && !current ? (
                <Link href={href}>{label}</Link>
              ) : (
                <span aria-current={current ? 'page' : undefined}>{label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
