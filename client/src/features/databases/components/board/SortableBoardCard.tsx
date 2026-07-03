import { useSortable } from "@dnd-kit/react/sortable";
import type { DatabaseRow } from "../../types";
import type { RowDragData } from "./types";

interface SortableBoardCardProps {
  row: DatabaseRow;
  /** Index of the card within its column. */
  index: number;
  /** The column key the card currently belongs to (used as the sortable group). */
  columnKey: string;
  /** Render-prop style children (kept plain here for simplicity). */
}

/**
 * A draggable + sortable board card. Registers itself with `@dnd-kit/react`'s
 * sortable plugin so it can be reordered within a column or moved to another.
 *
 * `group` is the column key; `index` is the card's position in that column.
 * The `data` payload lets the drop handler recover the row + source column.
 */
export function SortableBoardCard({
  row,
  index,
  columnKey,
}: SortableBoardCardProps) {
  const { ref, isDragging } = useSortable<RowDragData>({
    id: row.id,
    index,
    group: columnKey,
    data: { rowId: row.id, columnKey },
  });

  const title = row.page.title || "Sans titre";
  const icon = row.page.icon;

  return (
    <div
      ref={ref}
      className={[
        "rounded-md border bg-background p-2.5 shadow-sm transition-shadow",
        "cursor-grab active:cursor-grabbing select-none",
        isDragging ? "opacity-40" : "hover:shadow-md",
      ].join(" ")}
    >
      <span className="flex items-center gap-1.5 text-sm font-medium truncate">
        {icon && <span className="text-base leading-none">{icon}</span>}
        {title}
      </span>
    </div>
  );
}
