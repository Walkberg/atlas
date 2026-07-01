import type { BlockRendererProps } from "../block-factory/registry";
import { useEditableBlock } from "./useEditableBlock";

export function BulletListBlock({
  block,
  onEnter,
  onBackspaceEmpty,
}: BlockRendererProps) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content, {
    onEnter,
    onBackspaceEmpty,
  });
  return (
    <li
      ref={ref as React.RefObject<HTMLLIElement>}
      {...editableProps}
      data-placeholder="Élément de liste…"
      className="text-sm leading-relaxed outline-none"
    />
  );
}
