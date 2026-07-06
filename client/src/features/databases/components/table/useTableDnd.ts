import { useCallback } from "react";
import { useDatabase } from "../../providers/database-provider";
import { positionBetween } from "../../utils/positioning";
import type { DatabaseRow } from "../../types";
import type { RowDragData } from "./types";

export interface TableDnd {
  /** Resolve a drag end event and persist the row's new position. */
  handleDragEnd: (params: {
    source: RowDragData | null;
    targetIndex: number | null;
    canceled: boolean;
  }) => Promise<void>;
}

/**
 * Drag-and-drop logic for the flat table view. Unlike the board view there are
 * no columns, so a move only updates the row's fractional `position`. The
 * ordering source of truth is `rows` (already sorted ascending by position when
 * no client-side sort is active).
 */
export function useTableDnd(rows: DatabaseRow[]): TableDnd {
  const { moveRow } = useDatabase();

  const handleDragEnd = useCallback(
    async ({
      source,
      targetIndex,
      canceled,
    }: {
      source: RowDragData | null;
      targetIndex: number | null;
      canceled: boolean;
    }) => {
      if (canceled || !source) return;

      // Snapshot the ordered list excluding the dragged row so it doesn't bias
      // the position computation (it can't sit next to itself).
      const rowsWithoutSource = rows.filter((r) => r.id !== source.rowId);

      const clampedIndex =
        targetIndex === null
          ? rowsWithoutSource.length
          : Math.max(0, Math.min(targetIndex, rowsWithoutSource.length));

      const newPosition = positionBetween(rowsWithoutSource, clampedIndex);
      await moveRow({ rowId: source.rowId, position: newPosition });
    },
    [rows, moveRow],
  );

  return { handleDragEnd };
}
