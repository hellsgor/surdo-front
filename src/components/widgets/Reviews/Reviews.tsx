import clsx from 'clsx';

import { Button, Carousel, Section } from '@/components/ui';
import { RichText } from '@/components/ui/RichText/RichText';
import type { Reviews } from '@/types/widgets/Reviews';
import { pretty } from '@/utils/typography';

import styles from './Reviews.module.scss';
import { Review } from './components/Review/Review';

type Props = {
  className?: string;
  data: Reviews;
};

export function Reviews({ data: { title, profi, items }, className }: Props) {
  const slides = items
    .filter((review) => review.showOnMainPage)
    .toSorted((a, b) => a.order - b.order)
    .map((review) => ({
      id: review.id,
      content: (
        <Review
          key={review.id}
          review={review}
          content={review.text ? <RichText>{review.text}</RichText> : null}
          className={styles.review}
        />
      ),
    }));

  return (
    <Section sectionName="reviews" className={clsx(styles.section, className)}>
      <div className={styles.wrapper}>
        <header className={styles.header}>
          <h2 dangerouslySetInnerHTML={{ __html: pretty(title) }} />
          <Button {...profi} variant="ghost-orange">
            {profi.label}
          </Button>
        </header>
        <Carousel
          items={slides}
          layout="wide"
          nextLabel="Следующий отзыв"
          paginationLabel="Перейти к отзыву {{index}}"
        />
      </div>
    </Section>
  );
}
