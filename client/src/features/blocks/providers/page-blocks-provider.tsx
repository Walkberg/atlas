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
import type { Block, CreateBlockDto } from "../types";

interface PageBlocksState {
  blocks: Block[];
  nextCursor: string | null;
  isLoading: boolean;
  loadMore: () => Promise<void>;
  addBlock: (dto: Omit<CreateBlockDto, "pageId">) => Promise<Block>;
  focusBlockId: string | null;
  setFocusBlockId: (id: string | null) => void;
  updateBlockContent: (id: string, content: string) => Promise<void>;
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
  const [focusBlockId, setFocusBlockId] = useState<string | null>(null);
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

  const addBlock = useCallback(
    async (dto: Omit<CreateBlockDto, "pageId">) => {
      const block = await api.create({ ...dto, pageId });
      setBlocks((prev) => [...prev, block]);
      return block;
    },
    [api, pageId],
  );

  const updateBlockContent = useCallback(
    async (id: string, content: string) => {
      await api.update(id, { content });
      setBlocks((prev) =>
        prev.map((b) => (b.id === id ? { ...b, content } : b)),
      );
    },
    [api],
  );

  return (
    <PageBlocksContext.Provider
      value={{
        blocks,
        nextCursor,
        isLoading,
        loadMore,
        addBlock,
        focusBlockId,
        setFocusBlockId,
        updateBlockContent,
      }}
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
