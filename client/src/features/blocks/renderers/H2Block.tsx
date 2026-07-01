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
      className="text-2xl font-semibold mt-5 mb-2 outline-none"
    />
  );
}
