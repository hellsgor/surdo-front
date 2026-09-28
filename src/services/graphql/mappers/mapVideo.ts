import { toAbsoluteUrl } from '@/config/strapi';
import type { Video } from '@/types/primitives/Video';

import type { UploadFile } from '../generated/graphql';

type VideoRaw = Pick<UploadFile, 'url' | 'mime'>;

export function mapVideo(raw: VideoRaw | null): Video | null {
  if (!raw) return null;
  const url = toAbsoluteUrl(raw.url);
  if (!url) return null;
  return { url, mime: raw.mime };
}
