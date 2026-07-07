import { GripVertical } from "lucide-react";
import type { Block } from "../types";
import { blockRegistry } from "./registry";
import { useState } from "react";
import type { BlockType } from "../types";

interface BlockFactoryProps {
  block: Block;
  onEnter?: () => void;
  onBackspaceEmpty?: () => void;
  onSlashCommand?: (type: BlockType) => void;
  /**
   * Optional drag-handle ref. When provided (e.g. by a sortable wrapper),
   * dragging can only start from the grip, not from the block content.
   */
  dragHandleRef?: (el: HTMLElement | null) => void;
  /** Reduces opacity while the block is being dragged. */
  isDragging?: boolean;
}

export function BlockFactory({
  block,
  onEnter,
  onBackspaceEmpty,
  onSlashCommand,
  dragHandleRef,
  isDragging = false,
}: BlockFactoryProps) {
  const [hovered, setHovered] = useState(false);

  const Component = blockRegistry[block.type];
  if (!Component) return null;
  return (
    <div
      className={`flex flex-row gap-2 items-start justify-start ${isDragging ? "opacity-50" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        ref={dragHandleRef}
        className={`flex items-center justify-center w-6 h-6 cursor-grab ${hovered ? "opacity-100" : "opacity-0"} transition-opacity duration-200`}
      >
        <GripVertical size={16} />
      </div>
      <Component
        block={block}
        onEnter={onEnter}
        onBackspaceEmpty={onBackspaceEmpty}
        onSlashCommand={onSlashCommand}
      />
    </div>
  );
}
