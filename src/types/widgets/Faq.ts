import type { FaqItem } from '../components/FaqItem';
import type { Video } from '../primitives/Video';

export interface Faq {
  faqItems: FaqItem[];
  video: Video | null;
}
