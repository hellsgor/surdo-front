import clsx from 'clsx';
import type { Root, RootContent } from 'hast';
import Markdown, { type Components } from 'react-markdown';

import { strapiConfig, toAbsoluteUrl } from '@/config/strapi';
import { nobr } from '@/utils/typography';

import styles from './RichText.module.scss';

type Props = {
  children: string;
  variant?: 'default' | 'article';
  className?: string;
};

function applyNobr(node: Root | RootContent) {
  if (node.type === 'text') {
    node.value = nobr(node.value);
    return;
  }
  if ('children' in node) {
    node.children.forEach(applyNobr);
  }
}

// nobr должен идти по уже распарсенному дереву, а не по сырой markdown-строке:
// иначе он превращает пробел после "- "/"1. "/"##" в nbsp и ломает списки и заголовки
function rehypeNobr() {
  return (tree: Root) => {
    applyNobr(tree);
  };
}

const articleComponents: Components = {
  h1: 'h2',
  img({ src, alt, title, width, height }) {
    if (typeof src !== 'string' || !src) return null;

    // Strapi подставляет адрес CMS в Markdown. В dev нужен локальный прокси /uploads.
    const mediaPrefix = strapiConfig.MEDIA_URL;
    const path = src.startsWith(mediaPrefix + '/uploads/')
      ? src.slice(mediaPrefix.length)
      : src;
    const url = path.startsWith('/uploads/') ? toAbsoluteUrl(path) : path;
    if (!url) return null;

    // В Markdown Strapi обычно нет размеров, обязательных для next/image.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={alt ?? ''}
        title={title}
        width={width}
        height={height}
        loading="lazy"
      />
    );
  },
};

export function RichText({ children, className, variant = 'default' }: Props) {
  const article = variant === 'article';

  return (
    <div
      className={clsx(article ? styles.article : styles.richText, className)}
    >
      <Markdown
        rehypePlugins={[rehypeNobr]}
        components={article ? articleComponents : undefined}
        skipHtml={article}
      >
        {children}
      </Markdown>
    </div>
  );
}
