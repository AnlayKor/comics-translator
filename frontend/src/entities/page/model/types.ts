import type { TextBlock } from '@/entities/text-block';

export interface ComicPage {
  id: string;
  number: number;
  blocks: TextBlock[];
}
