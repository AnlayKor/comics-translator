import type { Chapter } from '@/entities/chapter';

export type ProjectStatus = 'in-progress' | 'done';

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  chapters: Chapter[];
}

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; color: string }
> = {
  'in-progress': { label: 'В работе', color: 'accentBlue' },
  done: { label: 'Завершено', color: 'accentGreen' },
};
