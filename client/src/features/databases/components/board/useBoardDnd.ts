import { useCallback, useMemo } from "react";
import { useDatabase } from "../../providers/database-provider";
import type {
  DatabaseRow,
  DatabaseProperty,
  CellValue,
} from "../../types";
import type { BoardColumn, RowDragData } from "./types";

/**
 * Compute a position for a row inserted at `index` inside `rows`,
 * which is assumed to be already sorted ascending by `position`.
 *
 * We use fractional positioning so we never need to renumber siblings:
 *  - prepend:           prev.position - 1
 *  - append:            next... none -> last.position + 1
 *  - between two:       (prev.position + next.position) / 2
 *
 * Positions are floats in the DB (Prisma `Float`), so this is safe. If two
 * neighbours ever become too close to represent, we fall back to an integer gap.
 */
function positionBetween(
  rows: DatabaseRow[],
  index: number,
): number {
  if (rows.length === 0) return 1;

  if (index <= 0) {
    return rows[0].position - 1;
  }
  if (index >= rows.length) {
    return rows[rows.length - 1].position + 1;
  }
  const lower = rows[index - 1].position;
  const upper = rows[index].position;
  const mid = (lower + upper) / 2;
  // Precision safety: neighbours collapsed to the same value.
  if (mid === lower || mid === upper) {
    return lower + 1;
  }
  return mid;
}

export interface BoardDnd {
  /** Columns with rows sorted ascending by position (the DnD source of truth). */
  columns: BoardColumn[];
  /** Resolve a drag end event and persist column + position changes. */
  handleDragEnd: (params: {
    source: RowDragData | null;
    targetColumnKey: string | null;
    targetIndex: number | null;
    canceled: boolean;
  }) => Promise<void>;
}

/**
 * Owns the board's drag-and-drop logic: deriving ordered columns from the
 * raw rows + the grouping property, and persisting moves (column change via
 * cell update, ordering via fractional row position).
 */
export function useBoardDnd(
  rows: DatabaseRow[],
  groupByProperty: DatabaseProperty | undefined,
): BoardDnd {
  const { moveRow } = useDatabase();

  const columns = useMemo(
    () => buildColumns(rows, groupByProperty),
    [rows, groupByProperty],
  );

  const handleDragEnd = useCallback(
    async ({
      source,
      targetColumnKey,
      targetIndex,
      canceled,
    }: {
      source: RowDragData | null;
      targetColumnKey: string | null;
      targetIndex: number | null;
      canceled: boolean;
    }) => {
      if (canceled || !source || !targetColumnKey) return;

      // Snapshot ordered rows for the *destination* column BEFORE any mutation.
      // The dragged row is excluded so it doesn't bias the position computation.
      const destRows = columns.find((c) => c.key === targetColumnKey)?.rows ?? [];
      const destRowsWithoutSource = destRows.filter(
        (r) => r.id !== source.rowId,
      );

      const clampedIndex =
        targetIndex === null
          ? destRowsWithoutSource.length
          : Math.max(0, Math.min(targetIndex, destRowsWithoutSource.length));

      const newPosition = positionBetween(destRowsWithoutSource, clampedIndex);

      const movedColumns = source.columnKey !== targetColumnKey;

      // Single atomic update: column change (cell) + new position. Combining
      // them avoids a two-step render that races with dnd-kit's DOM cleanup.
      if (movedColumns && groupByProperty) {
        const cellValue = cellValueForColumn(groupByProperty, targetColumnKey);
        await moveRow({
          rowId: source.rowId,
          position: newPosition,
          propertyId: groupByProperty.id,
          value: cellValue,
        });
      } else {
        await moveRow({ rowId: source.rowId, position: newPosition });
      }
    },
    [columns, groupByProperty, moveRow],
  );

  return { columns, handleDragEnd };
}

/** Build a cell value to assign a row to the given column key. */
function cellValueForColumn(
  property: DatabaseProperty,
  columnKey: string,
): CellValue {
  if (property.type === "SELECT") {
    return { optionId: columnKey === "__none__" ? null : columnKey };
  }
  // TEXT / other types: store the raw value, empty for the "no value" column.
  return { value: columnKey === "__none__" ? "" : columnKey };
}

/** Group rows into columns, each sorted ascending by position. */
export function buildColumns(
  rows: DatabaseRow[],
  property: DatabaseProperty | undefined,
): BoardColumn[] {
  const sorted = [...rows].sort((a, b) => a.position - b.position);

  if (!property) {
    return [{ key: "__none__", label: "Sans valeur", rows: sorted }];
  }

  if (property.type === "SELECT") {
    const optionMap = new Map(property.selectOptions.map((o) => [o.id, o]));
    const columnMap = new Map<string, BoardColumn>();

    for (const option of property.selectOptions) {
      columnMap.set(option.id, {
        key: option.id,
        label: option.label,
        color: option.color,
        rows: [],
      });
    }
    columnMap.set("__none__", {
      key: "__none__",
      label: "Sans valeur",
      rows: [],
    });

    for (const row of sorted) {
      const cell = row.cells[property.id] as
        | { optionId?: string | null }
        | undefined;
      const optionId = cell?.optionId;
      if (optionId && optionMap.has(optionId)) {
        columnMap.get(optionId)!.rows.push(row);
      } else {
        columnMap.get("__none__")!.rows.push(row);
      }
    }

    const cols = [...columnMap.values()];
    const noValueCol = cols.pop()!;
    return [...cols, noValueCol];
  }

  // TEXT / other types: group by raw value
  const columnMap = new Map<string, BoardColumn>();
  for (const row of sorted) {
    const cell = row.cells[property.id] as { value?: unknown } | undefined;
    const raw =
      cell?.value !== undefined && cell.value !== null && cell.value !== ""
        ? String(cell.value)
        : null;

    const key = raw ?? "__none__";
    if (!columnMap.has(key)) {
      columnMap.set(key, {
        key,
        label: raw ?? "Sans valeur",
        rows: [],
      });
    }
    columnMap.get(key)!.rows.push(row);
  }

  const cols = [...columnMap.values()];
  const noValueIdx = cols.findIndex((c) => c.key === "__none__");
  if (noValueIdx !== -1) {
    const [noValueCol] = cols.splice(noValueIdx, 1);
    cols.push(noValueCol);
  }
  return cols;
}
