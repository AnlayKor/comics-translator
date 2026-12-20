import type { TextBlock } from '@/entities/text-block';

export interface ComicPage {
  id: string;
  number: number;
  image?: string | null;
  blocks: TextBlock[];
}
