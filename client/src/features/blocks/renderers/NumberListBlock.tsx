import type { Block } from "../../types";

export function NumberListBlock({ block }: { block: Block }) {
  return (
    <li className="ml-4 list-decimal text-sm leading-relaxed">
      {block.content}
    </li>
  );
}
