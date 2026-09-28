'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';

import clsx from 'clsx';

import styles from './Accordion.module.scss';
import { AccordionItem } from './AccordionItem/AccordionItem';

export type AccordionItemData = {
  id: string;
  title: string;
  content: ReactNode;
};

type Props = {
  items: AccordionItemData[];
  className?: string;
  headingClassName?: string;
};

export function Accordion({ items, className, headingClassName }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className={clsx(styles.list, className)}>
      {items.map((item) => (
        <AccordionItem
          key={item.id}
          id={item.id}
          title={item.title}
          headingClassName={headingClassName}
          isOpen={item.id === openId}
          onToggle={() =>
            setOpenId((current) => (current === item.id ? null : item.id))
          }
        >
          {item.content}
        </AccordionItem>
      ))}
    </div>
  );
}
