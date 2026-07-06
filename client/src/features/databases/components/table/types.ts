/**
 * Data attached to a table row's sortable entity.
 * Lets us read the row id from `operation.source` when resolving a drop.
 *
 * (`columnKey` is kept for parity with the board's `RowDragData` shape but is
 * always `"table"` here — there are no lanes in the table view.)
 */
export interface RowDragData {
  rowId: string;
  columnKey: string;
}
