import type { Block } from "../../types";
import { useEditableBlock } from "./useEditableBlock";

export function QuoteBlock({ block }: { block: Block }) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content);
  return (
    <blockquote
      ref={ref as React.RefObject<HTMLQuoteElement>}
      {...editableProps}
      className="border-l-4 border-neutral-300 pl-4 italic text-sm text-neutral-600 my-2 outline-none"
    />
  );
}
