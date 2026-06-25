import { useCallback, useEffect, useState } from "react";
import { useBlocksApi } from "../providers/blocks-api-provider";
import { BlockFactory } from "../block-factory/BlockFactory";
import { BlockInserter } from "./BlockInserter";
import { DatabaseBlock } from "../../databases/components/DatabaseBlock";
import type { Block } from "../types";
import { BlockType } from "../types";

function RecursiveBlock({ block }: { block: Block }) {
  const api = useBlocksApi();
  const [children, setChildren] = useState<Block[]>([]);

  useEffect(() => {
    if (!block.hasChildren) return;
    api.listChildren(block.id).then(setChildren).catch(console.error);
  }, [api, block.id, block.hasChildren]);

  const renderBlock = (block: Block) => {
    switch (block.type) {
      case BlockType.DATABASE:
        return <DatabaseBlock key={block.id} block={block} />;
      default:
        return <BlockFactory block={block} />;
    }
  };

  return (
    <div>
      {renderBlock(block)}
      {children.length > 0 && (
        <div className="ml-4">
          {children.map((child) => (
            <RecursiveBlock key={child.id} block={child} />
          ))}
        </div>
      )}
    </div>
  );
}

interface BlockListProps {
  blocks: Block[];
  isLoading: boolean;
  nextCursor: string | null;
  loadMore: () => Promise<void>;
}

export function BlockList({
  blocks,
  isLoading,
  nextCursor,
  loadMore,
}: BlockListProps) {
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const el = e.currentTarget;
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 200;
      if (nearBottom && nextCursor && !isLoading) {
        loadMore();
      }
    },
    [nextCursor, isLoading, loadMore],
  );

  return (
    <div className="flex-1 overflow-y-auto px-16 py-8" onScroll={handleScroll}>
      {blocks.map((block) => (
        <RecursiveBlock key={block.id} block={block} />
      ))}
      {isLoading && (
        <p className="text-xs text-neutral-400 mt-4">Chargement…</p>
      )}
      <BlockInserter />
    </div>
  );
}
