import type { Block } from "../../types";

export function H1Block({ block }: { block: Block }) {
  return <h1 className="text-3xl font-bold mt-6 mb-2">{block.content}</h1>;
}
