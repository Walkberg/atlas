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
   * Render prop: receives the drag handle ref (attach it to the grip) and the
   * `isDragging` flag (dim the block while dragged). Keeping this a render prop
   * lets the wrapper stay agnostic of how the block renders its content.
   */
  children: (props: {
    handleRef: (el: HTMLElement | null) => void;
    isDragging: boolean;
  }) => React.ReactNode;
}

/**
 * Wraps a block in a `@dnd-kit/react` sortable entity. This is the only place
 * the blocks feature talks to dnd-kit, so swapping the DnD library tomorrow
 * would only touch this file.
 */
export function SortableBlockItem({
  block,
  group,
  index,
  children,
}: SortableBlockItemProps) {
  const { ref, handleRef, isDragging } = useSortable<BlockDragData>({
    id: block.id,
    index,
    group,
    type: "block",
    data: { blockId: block.id },
  });

  return <div ref={ref}>{children({ handleRef, isDragging })}</div>;
}
