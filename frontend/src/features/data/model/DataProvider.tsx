import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { ChapterStatus } from "@/entities/chapter";
import type { Project, ProjectStatus } from "@/entities/project";
import type { Term } from "@/entities/term";
import type { User, UserRole } from "@/entities/user";

interface AuthResult {
  ok: boolean;
  message?: string;
}

interface DataContextValue {
  loading: boolean;
  error: boolean;
  user: User | null;
  team: string | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (data: { name: string; email: string; password: string; role: UserRole; team: string }) => Promise<AuthResult>;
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
const TOKEN_KEY = "token";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);

  const authHeaders = (): Record<string, string> => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadData = async () => {
    const headers = authHeaders();
    const [projectsRes, termsRes] = await Promise.all([
      fetch("/api/projects", { headers }),
      fetch("/api/terms", { headers }),
    ]);
    if (!projectsRes.ok || !termsRes.ok) throw new Error("load failed");
    const projectsData = await projectsRes.json();
    const termsData = await termsRes.json();
    setProjects(projectsData.projects);
    setTerms(termsData.terms);
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error("unauthorized");
        return res.json();
      })
      .then(async (me: User) => {
        setUser(me);
        await loadData();
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setLoading(false);
      });
  }, []);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: data.detail ?? "Ошибка входа" };
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    try {
      await loadData();
    } catch {
      setError(true);
    }
    return { ok: true };
  };

  const register = async (payload: { name: string; email: string; password: string; role: UserRole; team: string }): Promise<AuthResult> => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: data.detail ?? "Ошибка регистрации" };
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    try {
      await loadData();
    } catch {
      setError(true);
    }
    return { ok: true };
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setProjects([]);
    setTerms([]);
    setError(false);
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
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders() },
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
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) {
      logout();
      return;
    }
    const data = await res.json();
    if (data.projects) setProjects(data.projects);
  };

  const updateBlockField = (
    pageId: string,
    blockId: string,
    field: "original" | "translation" | "comment",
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
    team: user?.team ?? null,
    login,
    register,
    logout,
    projects,
    terms,
    getProject,
    addProject: () => mutate("/api/projects", "POST"),
    deleteProject: (projectId) => mutate(`/api/projects/${projectId}`, "DELETE"),
    updateProject: (projectId, patch) => mutate(`/api/projects/${projectId}`, "PATCH", patch),
    addChapter: (projectId) => mutate(`/api/projects/${projectId}/chapters`, "POST"),
    deleteChapter: (_projectId, chapterId) => mutate(`/api/chapters/${chapterId}`, "DELETE"),
    updateChapter: (chapterId, status) => mutate(`/api/chapters/${chapterId}`, "PATCH", { status }),
    addPage: (chapterId) => mutate(`/api/chapters/${chapterId}/pages`, "POST"),
    deletePage: (_chapterId, pageId) => mutate(`/api/pages/${pageId}`, "DELETE"),
    updatePageImage: (pageId, image) => mutate(`/api/pages/${pageId}`, "PATCH", { image }),
    addBlock: (pageId) => mutate(`/api/pages/${pageId}/blocks`, "POST"),
    removeLastBlock: (pageId) => mutate(`/api/pages/${pageId}/blocks`, "DELETE"),
    setOriginal: (_projectId, _chapterId, pageId, blockId, value) =>
      updateBlockField(pageId, blockId, "original", value),
    setTranslation: (_projectId, _chapterId, pageId, blockId, value) =>
      updateBlockField(pageId, blockId, "translation", value),
    setComment: (_projectId, _chapterId, pageId, blockId, value) =>
      updateBlockField(pageId, blockId, "comment", value),
    flushSaves,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
}
