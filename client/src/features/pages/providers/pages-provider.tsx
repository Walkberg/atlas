import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePagesApi } from "./pages-api-provider";
import type { Page } from "../types";

interface PagesContextValue {
  pages: Page[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  create: (title: string, parentId?: string) => Promise<string>;
  updateTitle: (id: string, title: string) => Promise<void>;
  updateIcon: (id: string, icon: string | null) => Promise<void>;
  archive: (id: string) => Promise<void>;
}

const PagesContext = createContext<PagesContextValue | null>(null);

export function PagesProvider({ children }: { children: ReactNode }) {
  const api = usePagesApi();
  const [pages, setPages] = useState<Page[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.list();
      setPages(data);
      setError(null);
    } catch {
      setError("Impossible de charger les pages");
    } finally {
      setIsLoading(false);
    }
  }, [api]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(
    async (title: string, parentId?: string) => {
      const { id } = await api.create({ title, parentId });
      await refresh();
      return id;
    },
    [api, refresh],
  );

  const archive = useCallback(
    async (id: string) => {
      await api.archive(id);
      setPages((prev) => prev.filter((p) => p.id !== id));
    },
    [api],
  );

  const updateTitle = useCallback(
    async (id: string, title: string) => {
      await api.updateTitle(id, { title });
      setPages((prev) => prev.map((p) => (p.id === id ? { ...p, title } : p)));
    },
    [api],
  );

  const updateIcon = useCallback(
    async (id: string, icon: string | null) => {
      await api.updateIcon(id, { icon });
      setPages((prev) => prev.map((p) => (p.id === id ? { ...p, icon } : p)));
    },
    [api],
  );

  return (
    <PagesContext.Provider
      value={{
        pages,
        isLoading,
        error,
        refresh,
        create,
        updateTitle,
        updateIcon,
        archive,
      }}
    >
      {children}
    </PagesContext.Provider>
  );
}

export function usePages(): PagesContextValue {
  const ctx = useContext(PagesContext);
  if (!ctx) throw new Error("usePages must be used inside PagesProvider");
  return ctx;
}
