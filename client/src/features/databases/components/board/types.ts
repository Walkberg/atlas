import type { DatabaseRow } from "../../types";

/**
 * A board column is a "lane" in the Kanban view.
 * `key` is either a select-option id, a raw text value, or `__none__`
 * when the grouping property has no value for a row.
 */
export interface BoardColumn {
  key: string;
  label: string;
  color?: string;
  rows: DatabaseRow[];
}

/** The `__none__` sentinel column key (no value for the grouping property). */
export const NO_VALUE_COLUMN_KEY = "__none__";

/**
 * Data attached to a card's draggable/sortable entity.
 * Lets us read the row + originating column from `operation.source`.
 */
export interface RowDragData {
  rowId: string;
  columnKey: string;
}

/**
 * Data attached to a column body's droppable entity.
 * Used when a card is dropped on empty column space (append).
 */
export interface ColumnDropData {
  columnKey: string;
  /** Marker so we can distinguish column droppables from card sortables. */
  kind: "column";
}
