'use client';

import type { ReactNode } from 'react';

import clsx from 'clsx';

import { Icon } from '@/components/ui';

import styles from './AccordionItem.module.scss';

type Props = {
  id: string;
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  headingClassName?: string;
  children: ReactNode;
};

export function AccordionItem({
  id,
  title,
  isOpen,
  onToggle,
  headingClassName,
  children,
}: Props) {
  const contentId = `accordion-content-${id}`;

  return (
    <div className={styles.item}>
      <h3 className={headingClassName}>
        <button
          type="button"
          className={clsx(styles.trigger, isOpen && styles.triggerOpen)}
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={onToggle}
        >
          <span>{title}</span>
          <Icon
            name="chevron-down"
            className={clsx(styles.icon, isOpen && styles.iconOpen)}
          />
        </button>
      </h3>
      <div
        id={contentId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={clsx(
          styles.contentWrapper,
          isOpen && styles.contentWrapperOpen,
        )}
      >
        <div className={styles.contentInner}>{children}</div>
      </div>
    </div>
  );
}
