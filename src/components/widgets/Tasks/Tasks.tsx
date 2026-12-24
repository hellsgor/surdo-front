import { Section } from '@/components/ui/Section/Section';
import { ServiceCard } from '@/components/ui/ServiceCard/ServiceCard';
import type { Tasks } from '@/types/widgets/Tasks';
import { nobr, pretty } from '@/utils/typography';

import styles from './Tasks.module.scss';

type Props = { data: Tasks };

export function Tasks({ data }: Props) {
  const services = data.servicePages.toSorted((a, b) => a.order - b.order);

  return (
    <Section sectionName="tasks" className={styles.section}>
      <div className={styles.wrapper}>
        <div className={styles.contentWrapper}>
          <div className={styles.content}>
            <h2 dangerouslySetInnerHTML={{ __html: pretty(data.title) }} />
            <p>{nobr(data.text || '')}</p>
          </div>
        </div>

        <div className={styles.services}>
          {services.map((service) => (
            <ServiceCard key={service.id} data={service} mobileLayout="row" />
          ))}
        </div>
      </div>
    </Section>
  );
}
