import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { ServiceCard } from '@/components/ui/ServiceCard/ServiceCard';

describe('ServiceCard', () => {
  const data = {
    id: '123',
    title: 'Поддержка после кохлеарной имплантации для детей и родителей',
    slug: 'cochlear',
    order: 5,
  };

  it.each([undefined, 'row', 'card'] as const)(
    'при mobileLayout=%s вся карточка доступна по одной ссылке с клавиатуры',
    async (mobileLayout) => {
      const user = userEvent.setup();
      const { container } = render(
        <ServiceCard
          data={data}
          mobileLayout={mobileLayout}
          className="featured"
        />,
      );
      expect(container.firstElementChild).toHaveClass('featured');
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', '/cochlear');
      expect(
        within(link).getByRole('heading', { level: 3, name: data.title }),
      ).toBeInTheDocument();
      expect(within(link).getByText('Подробнее')).toBeInTheDocument();
      await user.tab();
      expect(link).toHaveFocus();
    },
  );
});
