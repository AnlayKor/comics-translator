import { createContext, useContext, useState, type ReactNode } from 'react';
import type { ComicPage } from '@/entities/page';
import type { Project } from '@/entities/project';
import type { User, UserRole } from '@/entities/user';
import { DEMO_USERS } from '@/entities/user';
import { DEMO_PROJECTS } from './demoData';

interface DataContextValue {
  user: User | null;
  team: string | null;
  login: (role: UserRole, team?: string) => void;
  logout: () => void;
  projects: Project[];
  getProject: (projectId: string | undefined) => Project | undefined;
  setOriginal: (
    projectId: string,
    chapterId: string,
    pageId: string,
    blockId: string,
    value: string,
  ) => void;
  setTranslation: (
    projectId: string,
    chapterId: string,
    pageId: string,
    blockId: string,
    value: string,
  ) => void;
  setComment: (
    projectId: string,
    chapterId: string,
    pageId: string,
    blockId: string,
    value: string,
  ) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);  const [team, setTeam] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>(DEMO_PROJECTS);

  const login = (role: UserRole) => {
    setUser(DEMO_USERS[role]);
    setTeam(DEMO_USERS[role].team);
  };
  const logout = () => {
    setUser(null);
    setTeam(null);
  };

  const getProject = (projectId: string | undefined) =>
    projects.find((project) => project.id === projectId);

  const updatePage = (
    projectId: string,
    chapterId: string,
    pageId: string,
    update: (page: ComicPage) => ComicPage,
  ) => {
    setProjects((previous) =>
      previous.map((project) =>
        project.id !== projectId
          ? project
          : {
              ...project,
              chapters: project.chapters.map((chapter) =>
                chapter.id !== chapterId
                  ? chapter
                  : {
                      ...chapter,
                      pages: chapter.pages.map((page) =>
                        page.id !== pageId ? page : update(page),
                      ),
                    },
              ),
            },
      ),
    );
  };

  const updateBlock = (
    projectId: string,
    chapterId: string,
    pageId: string,
    blockId: string,
    field: 'original' | 'translation' | 'comment',
    value: string,
  ) => {
    updatePage(projectId, chapterId, pageId, (page) => ({
      ...page,
      blocks: page.blocks.map((block) =>
        block.id === blockId ? { ...block, [field]: value } : block,
      ),
    }));
  };

  const value: DataContextValue = {
    user,
    team,
    login,
    logout,
    projects,
    getProject,
    setOriginal: (projectId, chapterId, pageId, blockId, text) =>
      updateBlock(projectId, chapterId, pageId, blockId, 'original', text),
    setTranslation: (projectId, chapterId, pageId, blockId, text) =>
      updateBlock(projectId, chapterId, pageId, blockId, 'translation', text),
    setComment: (projectId, chapterId, pageId, blockId, text) =>
      updateBlock(projectId, chapterId, pageId, blockId, 'comment', text),
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);

  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }

  return context;
}
