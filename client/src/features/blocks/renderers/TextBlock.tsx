import type { Block } from "../../types";
import { useEditableBlock } from "./useEditableBlock";

export function TextBlock({ block }: { block: Block }) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content);
  return (
    <p
      ref={ref as React.RefObject<HTMLParagraphElement>}
      {...editableProps}
      className="min-h-[1.5em] text-sm leading-relaxed outline-none"
    />
  );
}
