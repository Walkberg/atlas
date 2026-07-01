import type { BlockRendererProps } from "../block-factory/registry";
import { useEditableBlock } from "./useEditableBlock";

export function H1Block({
  block,
  onEnter,
  onBackspaceEmpty,
}: BlockRendererProps) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content, {
    onEnter,
    onBackspaceEmpty,
  });
  return (
    <h1
      ref={ref as React.RefObject<HTMLHeadingElement>}
      {...editableProps}
      className="flex-1 w-full text-3xl font-bold mt-1 mb-1 outline-none"
    />
  );
}
