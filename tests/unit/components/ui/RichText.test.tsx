import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RichText } from '@/components/ui/RichText/RichText';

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
