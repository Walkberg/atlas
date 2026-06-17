import type { Block } from "../../types";
import { useEditableBlock } from "./useEditableBlock";

export function H3Block({ block }: { block: Block }) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content);
  return (
    <h3
      ref={ref as React.RefObject<HTMLHeadingElement>}
      {...editableProps}
      className="text-xl font-semibold mt-4 mb-1 outline-none"
    />
  );
}
