import type { BlockRendererProps } from "../block-factory/registry";
import { useEditableBlock } from "./useEditableBlock";

export function QuoteBlock({
  block,
  onEnter,
  onBackspaceEmpty,
}: BlockRendererProps) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content, {
    onEnter,
    onBackspaceEmpty,
  });
  return (
    <blockquote
      ref={ref as React.RefObject<HTMLQuoteElement>}
      {...editableProps}
      className="border-l-4 border-neutral-300 pl-4 italic text-sm text-neutral-600 my-2 outline-none"
    />
  );
}
