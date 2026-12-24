'use client';

import { type ReactNode, useRef, useState, useSyncExternalStore } from 'react';

import clsx from 'clsx';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import 'swiper/css/pagination';
import { A11y, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import { Button } from '../Button/Button';
import { ExpandableHitArea } from '../ExpandableHitArea/ExpandableHitArea';
import { Icon } from '../Icon';
import paginationStyles from '../PaginationBullets/PaginationBullets.module.scss';
import styles from './Carousel.module.scss';

type Layout = 'grid' | 'wide';

type Props = {
  items: { id: string; content: ReactNode }[];
  layout?: Layout;
  header?: ReactNode;
  nextLabel: string;
  paginationLabel: string;
  className?: string;
};

function subscribe(onResize: () => void) {
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
}

function visibleSlides(layout: Layout) {
  const width = window.innerWidth;
  if (layout === 'wide') {
    // Размеры широких карточек совпадают с правилами .wide в SCSS.
    const remScale =
      parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    const container =
      Math.min(document.documentElement.clientWidth, 1440 * remScale) -
      (width < 768 ? 32 : 40) * remScale;
    const viewport = (container + width) / 2;
    const slideWidth =
      width < 768
        ? width * 0.85 + 24 * remScale
        : width < 1440
          ? Math.min((560 * width) / 1024, 560 * remScale) + (80 * width) / 1024
          : 720 * remScale;
    const count = viewport / slideWidth;
    // Снимок меняется только при изменении числа видимых карточек.
    return Math.floor(count) + (count % 1 > 0 ? 0.5 : 0);
  }
  if (width >= 1440) return 4;
  if (width >= 992) return 3;
  if (width >= 768) return 2;
  return 1.15;
}

export function Carousel({
  items,
  layout = 'grid',
  header,
  nextLabel,
  paginationLabel,
  className,
}: Props) {
  const swiper = useRef<SwiperType | null>(null);
  const [pagination, setPagination] = useState<HTMLDivElement | null>(null);
  const visible = useSyncExternalStore(
    subscribe,
    () => visibleSlides(layout),
    () => (layout === 'wide' ? 2.5 : 4),
  );
  const scrollable = items.length > visible;
  // Swiper переставляет слайды в loop, ему нужен ещё один за видимой областью.
  const loop = items.length > Math.ceil(visible);

  if (!items.length) return null;

  const nextButton = scrollable && (
    <ExpandableHitArea
      className={styles.nextHitArea}
      onClick={() => swiper.current?.slideNext()}
    >
      <Button
        variant="primary"
        shape="round"
        aria-label={nextLabel}
        className={styles.nextButton}
      >
        <Icon name="chevron-right" />
      </Button>
    </ExpandableHitArea>
  );

  return (
    <div
      className={clsx(styles.carousel, !header && styles.overlay, className)}
      onFocusCapture={(event) => {
        const instance = swiper.current;
        if (!instance || !scrollable || !event.target.matches(':focus-visible'))
          return;
        const slide = event.target.closest<HTMLElement>('.swiper-slide');
        if (!slide) return;
        // slideToLoop переставляет сфокусированный элемент и сбрасывает фокус в body.
        const index = instance.slides.indexOf(slide);
        if (index < instance.activeIndex) instance.slideTo(index, 0);
        else if (index >= instance.activeIndex + Math.floor(visible)) {
          instance.slideTo(index - Math.floor(visible) + 1, 0);
        }
      }}
      onKeyDown={(event) => {
        if (
          !scrollable ||
          event.altKey ||
          event.metaKey ||
          event.ctrlKey ||
          !(event.target instanceof Element) ||
          event.target.closest('.swiper-slide')
        )
          return;
        if (event.key === 'ArrowRight') swiper.current?.slideNext();
        else if (event.key === 'ArrowLeft') swiper.current?.slidePrev();
        else return;
        event.preventDefault();
      }}
    >
      {header && (
        <div className={styles.header}>
          {header}
          {nextButton}
        </div>
      )}
      <Swiper
        key={visible}
        className={styles[layout]}
        modules={[Pagination, A11y]}
        slidesPerView="auto"
        loop={loop}
        onBeforeTransitionStart={(instance, speed) => {
          // Firefox может объединить перестановку loop и переход в один кадр.
          // Без CSS-анимации браузер не пошлёт transitionend, и Swiper заблокирует кнопки.
          if (!speed || !loop) return;
          requestAnimationFrame(() => {
            if (instance.destroyed || !instance.animating) return;
            const wrapper = instance.wrapperEl;
            if (!wrapper.getAnimations().length) {
              wrapper.dispatchEvent(new Event('transitionend'));
            }
          });
        }}
        rewind={scrollable && !loop}
        allowTouchMove={scrollable}
        grabCursor={scrollable}
        pagination={{ el: pagination, clickable: true, enabled: scrollable }}
        a11y={{
          scrollOnFocus: false,
          paginationBulletMessage: paginationLabel,
          slideLabelMessage: '{{index}} из {{slidesLength}}',
        }}
        onSwiper={(instance) => {
          swiper.current = instance;
        }}
      >
        {items.map(({ id, content }) => (
          <SwiperSlide key={id}>{content}</SwiperSlide>
        ))}
      </Swiper>
      <div
        hidden={!scrollable}
        ref={setPagination}
        className={clsx(
          'swiper-pagination',
          styles.pagination,
          paginationStyles.bullets,
        )}
      />
      {!header && nextButton}
    </div>
  );
}
