export const ROUTES = {
  auth: '/auth',
  register: '/register',
  projects: '/projects',
  chapters: (projectId: string) => `/projects/${projectId}/chapters`,
  workspace: (projectId: string, chapterId: string) =>
    `/projects/${projectId}/chapters/${chapterId}/workspace`,
} as const;

export const ROUTE_PATTERNS = {
  projects: '/projects',
  chapters: '/projects/:projectId/chapters',
  workspace: '/projects/:projectId/chapters/:chapterId/workspace',
} as const;
