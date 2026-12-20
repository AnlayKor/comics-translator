import type { Chapter } from '@/entities/chapter';

export type ProjectStatus = 'in-progress' | 'done';

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  cover?: string | null;
  chapters: Chapter[];
}

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; color: string }
> = {
  'in-progress': { label: 'В работе', color: 'accentBlue' },
  done: { label: 'Завершено', color: 'accentGreen' },
};

export function countTranslatedChapters(project: Project): number {
  return project.chapters.filter((chapter) => chapter.status === 'done').length;
}
