import { Accordion, type AccordionItemData } from '@/components/ui';
import { Section } from '@/components/ui/Section/Section';
import type { Faq as FaqData } from '@/types/widgets/Faq';
import { nobr, pretty } from '@/utils/typography';

import styles from './Faq.module.scss';

type Props = { data: FaqData };

export function Faq({ data }: Props) {
  const items: AccordionItemData[] = data.faqItems.map((item) => ({
    id: item.id,
    title: nobr(item.question),
    content: <p className={styles.answer}>{item.answer}</p>,
  }));

  return (
    <Section sectionName="faq">
      <div className={styles.wrapper}>
        <h2 dangerouslySetInnerHTML={{ __html: pretty(data.title) }} />
        <div className={styles.row}>
          <Accordion
            items={items}
            className={styles.list}
            headingClassName={styles.question}
          />
          {data.video && (
            <div className={styles.videoWrapper}>
              <video
                className={styles.video}
                src={data.video.url}
                aria-hidden="true"
                autoPlay
                muted
                loop
                playsInline
              />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
