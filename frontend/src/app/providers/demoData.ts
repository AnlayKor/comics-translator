import type { Chapter } from '@/entities/chapter';
import type { Project } from '@/entities/project';
import type { ComicPage } from '@/entities/page';
import type { TextBlock } from '@/entities/text-block';

const blocks: TextBlock[] = [
  { id: 'p1-b1', original: 'Оригинал', translation: 'Перевод', comment: 'Комментарий' },
  { id: 'p1-b2', original: '', translation: '' },
  { id: 'p1-b3', original: '', translation: '' },
];

const page: ComicPage = {
  id: 'p1-page1',
  number: 1,
  blocks,
};

const chapter: Chapter = {
  id: 'p1-chapter1',
  number: 1,
  title: 'Глава',
  status: 'in-progress',
  pages: [page],
};

export const DEMO_PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'Название',
    description: 'Описание',
    status: 'in-progress',
    chapters: [chapter],
  },
];
