import type { Project } from './types';

export function countTranslatedChapters(project: Project): number {
  return project.chapters.filter((chapter) => chapter.status === 'done').length;
}
