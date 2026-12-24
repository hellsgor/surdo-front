import type { GlobalData } from '@/types/GlobalData';

import type { GlobalDataQuery } from '../generated/graphql';
import { mapImage } from './mapImage';
import { isServiceSlug } from './mapServicePage';

export type GlobalDataRaw = GlobalDataQuery;

const EMPTY_COLORED_TEXT = { text: null, colored: null };
const EMPTY_LINK = { label: '', href: '#', leftText: null, rightText: null };

type MenuNode = NonNullable<
  GlobalDataRaw['menuItems_connection']
>['nodes'][number];

function mapMenuLink(item: NonNullable<MenuNode['children'][number]>) {
  const { title, servicePage, isServiceLink } = item;
  const isDisabled = item.isDisabled ?? false;
  if (!isServiceLink) return { title, isDisabled, path: item.path ?? '/' };
  if (
    !servicePage?.publishedAt ||
    !servicePage.title?.trim() ||
    !isServiceSlug(servicePage.slug)
  )
    return null;
  return { title, isDisabled, path: `/${servicePage.slug}` };
}

export function mapGlobalData(raw: GlobalDataRaw): GlobalData {
  return {
    menuItems:
      raw.menuItems_connection?.nodes.flatMap((node) => {
        const link = mapMenuLink(node);
        if (!link) return [];
        return [
          {
            ...link,
            order: node.order,
            side: node.side ?? '',
            children: node.children.flatMap((child) => {
              const mapped = child && mapMenuLink(child);
              return mapped ? [mapped] : [];
            }),
          },
        ];
      }) ?? [],
    cta: {
      image: mapImage(raw.cta?.image ?? null),
      text: raw.cta?.text ?? null,
      tgLink: raw.cta?.tgLink ?? EMPTY_LINK,
      vkLink: raw.cta?.vkLink ?? EMPTY_LINK,
      title: raw.cta?.title ?? EMPTY_COLORED_TEXT,
    },
    footer: {
      copyRight: raw.footer?.copyRight ?? null,
      privacy: raw.footer?.privacy ?? EMPTY_LINK,
      createdByWhom: raw.footer?.createdByWhom ?? EMPTY_LINK,
    },
  };
}
