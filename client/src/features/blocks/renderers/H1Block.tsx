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
      className="text-3xl font-bold mt-6 mb-2 outline-none"
    />
  );
}
