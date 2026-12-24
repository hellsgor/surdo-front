import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { PageWithAside } from '@/components/layout/PageWithAside/PageWithAside';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs/Breadcrumbs';
import { RichText } from '@/components/ui/RichText/RichText';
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

describe('PageWithAside', () => {
  it('выводит произвольный контент и боковую область без вложенного main', () => {
    const { container } = render(
      <PageWithAside className="content" aside={<h2>Статьи по теме</h2>}>
        <article>Текст услуги</article>
      </PageWithAside>,
    );
    expect(container.firstElementChild).toHaveClass('content');
    expect(screen.getByRole('article')).toHaveTextContent('Текст услуги');
    expect(screen.getByRole('complementary')).toHaveTextContent(
      'Статьи по теме',
    );
    expect(screen.queryByRole('main')).not.toBeInTheDocument();
  });

  it('не добавляет пустую боковую область', () => {
    render(<PageWithAside>Текст услуги</PageWithAside>);
    expect(screen.getByText('Текст услуги')).toBeInTheDocument();
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});

describe('RichText', () => {
  it('понижает H1 статьи до H2 и сохраняет списки и ссылки', () => {
    render(
      <RichText variant="article">
        {'# Занятия\n\n- Первый пункт\n- [Второй пункт](/zrr)'}
      </RichText>,
    );
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Занятия' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Второй пункт' })).toHaveAttribute(
      'href',
      '/zrr',
    );
  });

  it.each(['/uploads/photo.png', 'http://localhost:1337/uploads/photo.png'])(
    'использует локальный прокси и сохраняет alt для %s',
    (url) => {
      render(
        <RichText variant="article">{`![Фото кабинета](${url})`}</RichText>,
      );
      expect(
        screen.getByRole('img', { name: 'Фото кабинета' }),
      ).toHaveAttribute('src', '/uploads/photo.png');
    },
  );

  it('не создаёт элементы из произвольного HTML', () => {
    render(
      <RichText variant="article">
        {'<button onclick="alert(1)">Опасная кнопка</button>'}
      </RichText>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('сохраняет оформление отзыва и неразрывные пробелы в тексте', () => {
    render(<RichText>{'Мы занимаемся **вместе**.'}</RichText>);
    expect(screen.getByRole('paragraph')).toHaveTextContent(
      'Мы занимаемся вместе.',
    );
    expect(screen.getByRole('paragraph').textContent).toContain(
      'Мы\u00a0занимаемся',
    );
    expect(screen.getByRole('strong')).toHaveTextContent('вместе');
  });
});
