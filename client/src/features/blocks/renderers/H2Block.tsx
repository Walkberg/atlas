import type { BlockRendererProps } from "../block-factory/registry";
import { useEditableBlock } from "./useEditableBlock";

export function H2Block({
  block,
  onEnter,
  onBackspaceEmpty,
}: BlockRendererProps) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content, {
    onEnter,
    onBackspaceEmpty,
  });
  return (
    <h2
      ref={ref as React.RefObject<HTMLHeadingElement>}
      {...editableProps}
      className="flex-1 w-full text-2xl font-semibold mt-1 mb-1 outline-none"
    />
  );
}
