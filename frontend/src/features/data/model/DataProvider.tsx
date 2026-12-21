import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ChapterStatus } from '@/entities/chapter';
import type { Project, ProjectStatus } from '@/entities/project';
import type { Term } from '@/entities/term';
import type { User, UserRole } from '@/entities/user';
import { DEMO_USERS } from '@/entities/user';

interface DataContextValue {
  loading: boolean;
  error: boolean;
  user: User | null;
  team: string | null;
  login: (role: UserRole) => void;
  logout: () => void;
  projects: Project[];
  terms: Term[];
  getProject: (projectId: string | undefined) => Project | undefined;
  addProject: () => void;
  deleteProject: (projectId: string) => void;
  updateProject: (projectId: string, patch: { description?: string; status?: ProjectStatus; cover?: string }) => void;
  addChapter: (projectId: string) => void;
  deleteChapter: (projectId: string, chapterId: string) => void;
  updateChapter: (chapterId: string, status: ChapterStatus) => void;
  addPage: (chapterId: string) => void;
  deletePage: (chapterId: string, pageId: string) => void;
  updatePageImage: (pageId: string, image: string) => void;
  addBlock: (pageId: string) => void;
  removeLastBlock: (pageId: string) => void;
  setOriginal: (projectId: string, chapterId: string, pageId: string, blockId: string, value: string) => void;
  setTranslation: (projectId: string, chapterId: string, pageId: string, blockId: string, value: string) => void;
  setComment: (projectId: string, chapterId: string, pageId: string, blockId: string, value: string) => void;
  flushSaves: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [team, setTeam] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/projects').then((res) => res.json()),
      fetch('/api/terms').then((res) => res.json()),
    ])
      .then(([projectsData, termsData]) => {
        setProjects(projectsData.projects);
        setTerms(termsData.terms);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  const login = (role: UserRole) => {
    setUser(DEMO_USERS[role]);
    setTeam(DEMO_USERS[role].team);
  };
  const logout = () => {
    setUser(null);
    setTeam(null);
  };

  const getProject = (projectId: string | undefined) =>
    projects.find((project) => String(project.id) === projectId);

  const pending = useRef(new Map<string, Record<string, string>>());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const saveBlock = (blockId: string) => {
    const changes = pending.current.get(blockId);
    if (!changes) return;
    pending.current.delete(blockId);
    clearTimeout(timers.current.get(blockId));
    timers.current.delete(blockId);
    fetch(`/api/blocks/${blockId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
  };

  const flushSaves = () => {
    for (const blockId of [...pending.current.keys()]) saveBlock(blockId);
  };

  const mutate = async (url: string, method: string, body?: unknown) => {
    flushSaves();
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (data.projects) setProjects(data.projects);
  };

  const updateBlockField = (
    pageId: string,
    blockId: string,
    field: 'original' | 'translation' | 'comment',
    value: string,
  ) => {
    setProjects((previous) =>
      previous.map((project) => ({
        ...project,
        chapters: project.chapters.map((chapter) => ({
          ...chapter,
          pages: chapter.pages.map((page) =>
            page.id !== pageId
              ? page
              : {
                  ...page,
                  blocks: page.blocks.map((block) =>
                    block.id === blockId ? { ...block, [field]: value } : block,
                  ),
                },
          ),
        })),
      })),
    );
    pending.current.set(blockId, {
      ...(pending.current.get(blockId) ?? {}),
      [field]: value,
    });
    clearTimeout(timers.current.get(blockId));
    timers.current.set(blockId, setTimeout(() => saveBlock(blockId), 400));
  };

  const value: DataContextValue = {
    loading,
    error,
    user,
    team,
    login,
    logout,
    projects,
    terms,
    getProject,
    addProject: () => mutate('/api/projects', 'POST'),
    deleteProject: (projectId) => mutate(`/api/projects/${projectId}`, 'DELETE'),
    updateProject: (projectId, patch) => mutate(`/api/projects/${projectId}`, 'PATCH', patch),
    addChapter: (projectId) => mutate(`/api/projects/${projectId}/chapters`, 'POST'),
    deleteChapter: (_projectId, chapterId) => mutate(`/api/chapters/${chapterId}`, 'DELETE'),
    updateChapter: (chapterId, status) => mutate(`/api/chapters/${chapterId}`, 'PATCH', { status }),
    addPage: (chapterId) => mutate(`/api/chapters/${chapterId}/pages`, 'POST'),
    deletePage: (_chapterId, pageId) => mutate(`/api/pages/${pageId}`, 'DELETE'),
    updatePageImage: (pageId, image) => mutate(`/api/pages/${pageId}`, 'PATCH', { image }),
    addBlock: (pageId) => mutate(`/api/pages/${pageId}/blocks`, 'POST'),
    removeLastBlock: (pageId) => mutate(`/api/pages/${pageId}/blocks`, 'DELETE'),
    setOriginal: (_projectId, _chapterId, pageId, blockId, value) =>
      updateBlockField(pageId, blockId, 'original', value),
    setTranslation: (_projectId, _chapterId, pageId, blockId, value) =>
      updateBlockField(pageId, blockId, 'translation', value),
    setComment: (_projectId, _chapterId, pageId, blockId, value) =>
      updateBlockField(pageId, blockId, 'comment', value),
    flushSaves,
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

