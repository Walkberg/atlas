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
import type { Block, BlockType, CreateBlockDto } from "../types";

interface PageBlocksState {
  blocks: Block[];
  nextCursor: string | null;
  isLoading: boolean;
  loadMore: () => Promise<void>;
  addBlock: (dto: Omit<CreateBlockDto, "pageId">) => Promise<Block>;
  addChildBlock: (
    parentId: string,
    dto: Omit<CreateBlockDto, "pageId" | "parentId">,
  ) => Promise<Block>;
  deleteBlock: (id: string) => Promise<void>;
  updateBlock: (
    id: string,
    updates: { content?: string; type?: BlockType },
  ) => Promise<void>;
  /**
   * Reorders a block optimistically using the caller-computed `ordered` list,
   * then persists the new position to the server via `beforeId`/`afterId`.
   * On error we only log — the next refresh re-syncs from the server.
   */
  moveBlock: (
    id: string,
    ordered: Block[],
    beforeId: string | null,
    afterId: string | null,
  ) => Promise<void>;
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
      setBlocks((prev) => {
        if (dto.afterBlockId) {
          const idx = prev.findIndex((b) => b.id === dto.afterBlockId);
          if (idx !== -1) {
            const next = [...prev];
            next.splice(idx + 1, 0, block);
            return next;
          }
        }
        return [...prev, block];
      });
      return block;
    },
    [api, pageId],
  );

  const deleteBlock = useCallback(
    async (id: string) => {
      await api.delete(id);
      setBlocks((prev) => prev.filter((b) => b.id !== id));
    },
    [api],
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

  const addChildBlock = useCallback(
    async (
      parentId: string,
      dto: Omit<CreateBlockDto, "pageId" | "parentId">,
    ) => {
      const block = await api.create({ ...dto, pageId, parentId });
      // Mark parent as having children in root blocks state
      setBlocks((prev) =>
        prev.map((b) => (b.id === parentId ? { ...b, hasChildren: true } : b)),
      );
      return block;
    },
    [api, pageId],
  );

  const updateBlock = useCallback(
    async (id: string, updates: { content?: string; type?: BlockType }) => {
      await api.update(id, updates);
      setBlocks((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...updates } : b)),
      );
    },
    [api],
  );

  const moveBlock = useCallback(
    async (
      id: string,
      ordered: Block[],
      beforeId: string | null,
      afterId: string | null,
    ) => {
      // Optimistic: caller already computed the target order.
      setBlocks(ordered);
      try {
        const updated = await api.move(id, { beforeId, afterId });
        // Keep the server-assigned position in sync (idempotent if unchanged).
        setBlocks((prev) =>
          prev.map((b) => (b.id === id ? { ...b, position: updated.position } : b)),
        );
      } catch (err) {
        // No rollback: the next page load re-syncs from the server source of truth.
        console.error("Failed to move block", id, err);
      }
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
        addChildBlock,
        deleteBlock,
        updateBlock,
        moveBlock,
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
