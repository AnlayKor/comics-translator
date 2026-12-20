import type { ComicPage } from '@/entities/page';

export type ChapterStatus = 'in-progress' | 'review' | 'done';

export interface Chapter {
  id: string;
  number: number;
  title: string;
  status: ChapterStatus;
  pages: ComicPage[];
}

export const CHAPTER_STATUS_META: Record<
  ChapterStatus,
  { label: string; color: string }
> = {
  'in-progress': { label: 'В работе', color: 'accentBlue' },
  review: { label: 'На проверке', color: 'accentOrange' },
  done: { label: 'Завершено', color: 'accentGreen' },
};

export function countTranslatedPages(chapter: Chapter): number {
  return chapter.pages.filter((page) =>
    page.blocks.every((block) => block.translation.trim().length > 0),
  ).length;
}
