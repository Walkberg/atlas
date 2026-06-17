import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useBlocksApi } from "./blocks-api-provider";
import type { Block } from "../types";

interface PageBlocksState {
  blocks: Block[];
  nextCursor: string | null;
  isLoading: boolean;
  loadMore: () => Promise<void>;
}

const PageBlocksContext = createContext<PageBlocksState | null>(null);

export function PageBlocksProvider({
  pageId,
  children,
}: {
  pageId: string;
  children: ReactNode;
}) {
  const api = useBlocksApi();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const initialized = useRef(false);

  useEffect(() => {
    initialized.current = false;
    setBlocks([]);
    setNextCursor(null);
    setIsLoading(true);

    api
      .listPageBlocks(pageId, undefined, 50)
      .then((result) => {
        setBlocks(result.items);
        setNextCursor(result.nextCursor);
      })
      .catch(console.error)
      .finally(() => {
        setIsLoading(false);
        initialized.current = true;
      });
  }, [api, pageId]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || isLoading) return;
    setIsLoading(true);
    try {
      const result = await api.listPageBlocks(pageId, nextCursor, 50);
      setBlocks((prev) => [...prev, ...result.items]);
      setNextCursor(result.nextCursor);
    } finally {
      setIsLoading(false);
    }
  }, [api, pageId, nextCursor, isLoading]);

  return (
    <PageBlocksContext.Provider
      value={{ blocks, nextCursor, isLoading, loadMore }}
    >
      {children}
    </PageBlocksContext.Provider>
  );
}

export function usePageBlocks(): PageBlocksState {
  const ctx = useContext(PageBlocksContext);
  if (!ctx)
    throw new Error("usePageBlocks must be used inside PageBlocksProvider");
  return ctx;
}
