import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Breadcrumbs } from '@/components/ui/Breadcrumbs/Breadcrumbs';

describe('Breadcrumbs', () => {
  it('выводит навигацию по уровням и отмечает текущую страницу без ссылки', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Главная', href: '/' },
          { label: 'Статьи', href: '/articles' },
          { label: 'Нарушение слуха', href: '/hearing' },
        ]}
      />,
    );
    const nav = within(
      screen.getByRole('navigation', { name: 'Хлебные крошки' }),
    );
    const list = within(nav.getByRole('list'));
    expect(list.getAllByRole('listitem')).toHaveLength(3);
    expect(list.getByRole('link', { name: 'Главная' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(list.getByRole('link', { name: 'Статьи' })).toHaveAttribute(
      'href',
      '/articles',
    );
    expect(list.getAllByRole('link')).toHaveLength(2);
    expect(list.getByText('Нарушение слуха')).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('скрывает пустую навигацию', () => {
    render(<Breadcrumbs items={[]} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
