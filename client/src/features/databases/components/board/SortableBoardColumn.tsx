import { useDroppable } from "@dnd-kit/react";
import type { BoardColumn, ColumnDropData } from "./types";
import { SortableBoardCard } from "./SortableBoardCard";

interface SortableBoardColumnProps {
  column: BoardColumn;
}

/**
 * A board column. The body is a droppable target so that dropping a card on
 * empty column space appends it to the end (instead of relying solely on
 * sortable-to-sortable collisions, which fail on an empty/short column).
 *
 * Each card inside uses {@link SortableBoardCard} for sorting within/across columns.
 */
export function SortableBoardColumn({ column }: SortableBoardColumnProps) {
  const { ref, isDropTarget } = useDroppable<ColumnDropData>({
    id: `column:${column.key}`,
    type: "board-column",
    data: { columnKey: column.key, kind: "column" },
  });

  return (
    <div className="flex flex-col gap-2 min-w-[220px] max-w-[280px] flex-shrink-0">
      {/* Column header */}
      <div className="flex items-center gap-2 px-1">
        {column.color && (
          <span
            className="inline-block size-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: column.color }}
          />
        )}
        <span className="text-sm font-semibold truncate">{column.label}</span>
        <span className="ml-auto text-xs text-muted-foreground bg-muted rounded px-1.5 py-0.5">
          {column.rows.length}
        </span>
      </div>

      {/* Drop zone body */}
      <div
        ref={ref}
        className={[
          "flex flex-col gap-1.5 min-h-[60px] rounded-md p-1.5 transition-colors",
          isDropTarget ? "bg-muted" : "bg-muted/40",
        ].join(" ")}
      >
        {column.rows.map((row, index) => (
          <SortableBoardCard
            key={row.id}
            row={row}
            index={index}
            columnKey={column.key}
          />
        ))}
        {column.rows.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-4 text-xs text-muted-foreground">
            Vide
          </div>
        )}
      </div>
    </div>
  );
}
