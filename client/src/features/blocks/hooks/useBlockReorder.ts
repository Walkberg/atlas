import { useCallback } from "react";
import type { Block } from "../types";
import { usePageBlocks } from "../providers/page-blocks-provider";

export interface BlockNeighbors {
  beforeId: string | null;
  afterId: string | null;
}

/**
 * Insert the dragged block at `targetIndex` within the list that already
 * excludes it (i.e. `blocksWithoutSource`). Pure: no React, no network.
 *
 * Mirrors the index-based scheme used by the database table view so the two
 * features share the same mental model for reordering.
 */
export function reorderBlocks(
  blocksWithoutSource: Block[],
  moved: Block,
  targetIndex: number,
): Block[] {
  const clamped = Math.max(0, Math.min(targetIndex, blocksWithoutSource.length));
  const next = [...blocksWithoutSource];
  next.splice(clamped, 0, moved);
  return next;
}

/**
 * Given the final ordered list (dragged block included) and its id, returns
 * the ids of the blocks that should surround it. `null` means "no neighbor on
 * that side" (start/end of the list).
 */
export function deriveNeighbors(
  ordered: Block[],
  movedId: string,
): BlockNeighbors {
  const idx = ordered.findIndex((b) => b.id === movedId);
  if (idx === -1) return { beforeId: null, afterId: null };

  const before = idx > 0 ? ordered[idx - 1] : null;
  const after = idx < ordered.length - 1 ? ordered[idx + 1] : null;
  return {
    beforeId: before?.id ?? null,
    afterId: after?.id ?? null,
  };
}

/**
 * Orchestrates a reorder end-to-end: optimistic state update followed by the
 * server call. Kept thin on purpose — the array math lives in the pure helpers
 * above, and all persistence lives in the provider.
 *
 * @param blocks   Current ordered list of root blocks (including the source).
 * @param sourceId Id of the dragged block.
 * @param targetIndex Where to drop it, expressed against the list WITHOUT the
 *                   source (same convention as the database table view).
 *                   `null` means "drop at the end".
 */
export function useBlockReorder() {
  const { moveBlock } = usePageBlocks();

  return useCallback(
    async (
      blocks: Block[],
      sourceId: string,
      targetIndex: number | null,
    ) => {
      const source = blocks.find((b) => b.id === sourceId);
      if (!source) return;

      const withoutSource = blocks.filter((b) => b.id !== sourceId);
      const resolvedIndex =
        targetIndex == null ? withoutSource.length : targetIndex;

      const ordered = reorderBlocks(withoutSource, source, resolvedIndex);
      const { beforeId, afterId } = deriveNeighbors(ordered, sourceId);
      await moveBlock(sourceId, ordered, beforeId, afterId);
    },
    [moveBlock],
  );
}
