import type { BlockRendererProps } from "../block-factory/registry";
import { useEditableBlock } from "./useEditableBlock";

export function H3Block({
  block,
  onEnter,
  onBackspaceEmpty,
}: BlockRendererProps) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content, {
    onEnter,
    onBackspaceEmpty,
  });
  return (
    <h3
      ref={ref as React.RefObject<HTMLHeadingElement>}
      {...editableProps}
      className="text-xl font-semibold mt-4 mb-1 outline-none"
    />
  );
}
