import type { Block } from "../../types";

export function QuoteBlock({ block }: { block: Block }) {
  return (
    <blockquote className="border-l-4 border-neutral-300 pl-4 italic text-sm text-neutral-600 my-2">
      {block.content}
    </blockquote>
  );
}
