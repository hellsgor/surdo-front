import type { FaqItem } from '../components/FaqItem';
import type { ColoredText } from '../primitives/ColoredText';
import type { Video } from '../primitives/Video';

export interface Faq {
  title: ColoredText;
  faqItems: FaqItem[];
  video: Video | null;
}
