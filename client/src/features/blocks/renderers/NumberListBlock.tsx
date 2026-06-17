import type { Block } from "../../types";
import { useEditableBlock } from "./useEditableBlock";

export function NumberListBlock({ block }: { block: Block }) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content);
  return (
    <li
      ref={ref as React.RefObject<HTMLLIElement>}
      {...editableProps}
      className="ml-4 list-decimal text-sm leading-relaxed outline-none"
    />
  );
}
