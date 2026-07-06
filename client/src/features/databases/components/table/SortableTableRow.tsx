import { useSortable } from "@dnd-kit/react/sortable";
import { GripVerticalIcon } from "lucide-react";
import type { DatabaseRow, DatabaseProperty } from "../../types";
import type { RowDragData } from "./types";
import { DatabaseTableCell } from "../DatabaseTableCell";
import { useDatabase } from "../../providers/database-provider";

interface SortableTableRowProps {
  row: DatabaseRow;
  /** Index of the row in the displayed (sorted) list. */
  index: number;
  /** Shared sortable group identifier. */
  group: string;
  /** All properties to render as cells. */
  properties: DatabaseProperty[];
  /** When true (sorts active), dragging is disabled. */
  disabled?: boolean;
}

/**
 * A sortable table row. Registers itself with `@dnd-kit/react`'s sortable
 * plugin so it can be reordered within the table.
 *
 * The drag is restricted to a handle cell (first column) so that interacting
 * with cell inputs (text, select...) never starts a drag.
 */
export function SortableTableRow({
  row,
  index,
  group,
  properties,
  disabled,
}: SortableTableRowProps) {
  const { updateCell } = useDatabase();
  const { ref, handleRef, isDragging } = useSortable<RowDragData>({
    id: row.id,
    index,
    group,
    type: "table-row",
    data: { rowId: row.id, columnKey: group },
    disabled,
  });

  return (
    <tr
      ref={ref}
      className={[
        "border-b hover:bg-muted/50 group",
        isDragging ? "opacity-40" : "",
      ].join(" ")}
    >
      {/* Drag handle cell */}
      <td className="w-8 p-0 border-r text-center align-middle">
        {!disabled && (
          <button
            type="button"
            ref={handleRef}
            className="flex items-center justify-center w-full h-full py-2 text-muted-foreground/50 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing"
            aria-label="Déplacer la ligne"
            tabIndex={-1}
          >
            <GripVerticalIcon className="size-4" />
          </button>
        )}
      </td>

      {properties.map((prop) => (
        <td
          key={prop.id}
          className="p-2 border-r last:border-r-0 min-w-[150px] max-w-[300px]"
        >
          <DatabaseTableCell
            property={prop}
            pageId={row.pageId}
            value={row.cells[prop.id] || {}}
            onChange={(value) => updateCell(row.id, prop.id, value)}
          />
        </td>
      ))}
    </tr>
  );
}
