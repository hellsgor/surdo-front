import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageWithAside } from '@/components/layout/PageWithAside/PageWithAside';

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
