import type { Block } from "../../types";

export function TextBlock({ block }: { block: Block }) {
  return (
    <p className="min-h-[1.5em] text-sm leading-relaxed">{block.content}</p>
  );
}
