import type { Block } from "../../types";

export function BulletListBlock({ block }: { block: Block }) {
  return (
    <li className="ml-4 list-disc text-sm leading-relaxed">{block.content}</li>
  );
}
