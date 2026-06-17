import type { Block } from "../../types";

export function H3Block({ block }: { block: Block }) {
  return <h3 className="text-xl font-semibold mt-4 mb-1">{block.content}</h3>;
}
