import type { Block } from "../../types";
import { useEditableBlock } from "./useEditableBlock";

export function H2Block({ block }: { block: Block }) {
  const { ref, editableProps } = useEditableBlock(block.id, block.content);
  return (
    <h2
      ref={ref as React.RefObject<HTMLHeadingElement>}
      {...editableProps}
      className="text-2xl font-semibold mt-5 mb-2 outline-none"
    />
  );
}
