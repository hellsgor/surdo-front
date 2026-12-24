import { Carousel, Section, ServiceCard } from '@/components/ui';
import type { ServicePageCard } from '@/types/components/ServicePageCard';

import styles from './RelatedServices.module.scss';

type Props = { items: ServicePageCard[]; currentId: string };

export function RelatedServices({ items, currentId }: Props) {
  const unique = new Map(items.map((item) => [item.id, item]));
  unique.delete(currentId);
  const services = [...unique.values()].sort((a, b) => a.order - b.order);
  if (!services.length) return null;

  return (
    <Section sectionName="related-services" className={styles.section}>
      <Carousel
        header={<h2>Другие услуги</h2>}
        nextLabel="Следующая услуга"
        paginationLabel="Перейти к услуге {{index}}"
        items={services.map((service) => ({
          id: service.id,
          content: (
            <ServiceCard
              key={service.id}
              data={service}
              className={styles.card}
            />
          ),
        }))}
      />
    </Section>
  );
}
