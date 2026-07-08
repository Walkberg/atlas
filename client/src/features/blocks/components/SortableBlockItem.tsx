import { useSortable } from "@dnd-kit/react/sortable";
import type { Block } from "../types";
import type { BlockDragData } from "./types";

interface SortableBlockItemProps {
  block: Block;
  /** Shared sortable group identifier for this page's root blocks. */
  group: string;
  /** Index of the block in the displayed list. */
  index: number;
  /**
   * Insertion index of the current drop, expressed against the list WITHOUT
   * the dragged source (same convention as the reorder logic), or `null` when
   * no drag is in progress. Lifted to the parent because the drag-over event
   * only fires once per target change, not continuously.
   */
  dropInsertIndex?: number | null;
  /**
   * Render prop: receives the drag handle ref (attach it to the grip) and the
   * `isDragging` flag (dim the block while dragged). Keeping this a render prop
   * lets the wrapper stay agnostic of how the block renders its content.
   */
  children: (props: {
    handleRef: (el: HTMLElement | null) => void;
    isDragging: boolean;
  }) => React.ReactNode;
}

function DropIndicator({ position }: { position: "above" | "below" }) {
  return (
    <div
      aria-hidden
      className={[
        "pointer-events-none absolute right-0 h-0.5 rounded-full bg-blue-500",
        "left-8",
        position === "above" ? "top-0" : "bottom-0",
      ].join(" ")}
    />
  );
}

export function SortableBlockItem({
  block,
  group,
  index,
  dropInsertIndex,
  children,
}: SortableBlockItemProps) {
  const { ref, handleRef, isDragging } = useSortable<BlockDragData>({
    id: block.id,
    index,
    group,
    type: "block",
    data: { blockId: block.id },
  });

  let indicator: "above" | "below" | null = null;
  if (dropInsertIndex != null) {
    if (dropInsertIndex === index) indicator = "above";
    else if (dropInsertIndex === index + 1) indicator = "below";
  }

  return (
    <div ref={ref} className="relative">
      {indicator && <DropIndicator position={indicator} />}
      {children({ handleRef, isDragging })}
    </div>
  );
}
