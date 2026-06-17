import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { OpenTab } from "../types";

interface TabsContextValue {
  tabs: OpenTab[];
  activePageId: string | null;
  openTab: (tab: OpenTab) => void;
  closeTab: (pageId: string) => void;
  activateTab: (pageId: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export function TabsProvider({ children }: { children: ReactNode }) {
  const [tabs, setTabs] = useState<OpenTab[]>([]);
  const [activePageId, setActivePageId] = useState<string | null>(null);

  const openTab = useCallback((tab: OpenTab) => {
    setTabs((prev) => {
      const exists = prev.find((t) => t.pageId === tab.pageId);
      if (exists) return prev.map((t) => (t.pageId === tab.pageId ? tab : t));
      return [...prev, tab];
    });
    setActivePageId(tab.pageId);
  }, []);

  const closeTab = useCallback(
    (pageId: string) => {
      setTabs((prev) => prev.filter((t) => t.pageId !== pageId));
      if (activePageId === pageId) {
        setActivePageId((prev) => {
          const remaining = tabs.filter((t) => t.pageId !== pageId);
          return remaining.length > 0
            ? remaining[remaining.length - 1].pageId
            : null;
        });
      }
    },
    [activePageId, tabs],
  );

  const activateTab = useCallback((pageId: string) => {
    setActivePageId(pageId);
  }, []);

  return (
    <TabsContext.Provider
      value={{ tabs, activePageId, openTab, closeTab, activateTab }}
    >
      {children}
    </TabsContext.Provider>
  );
}

export function useTabs(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("useTabs must be used inside TabsProvider");
  return ctx;
}
