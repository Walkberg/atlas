import type { Block } from "../types";
import { blockRegistry } from "./registry";

export function BlockFactory({ block }: { block: Block }) {
  const Component = blockRegistry[block.type];
  if (!Component) return null;
  return <Component block={block} />;
}
