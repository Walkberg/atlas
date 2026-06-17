import type { Block } from "../../types";

export function H2Block({ block }: { block: Block }) {
  return <h2 className="text-2xl font-semibold mt-5 mb-2">{block.content}</h2>;
}
