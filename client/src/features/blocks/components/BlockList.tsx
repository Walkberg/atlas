import { useCallback, useEffect, useState } from "react";
import { useBlocksApi } from "../providers/blocks-api-provider";
import { usePageBlocks } from "../providers/page-blocks-provider";
import { BlockFactory } from "../block-factory/BlockFactory";
import { BlockInserter } from "./BlockInserter";
import { BlockType, type Block } from "../types";

// ── helpers ────────────────────────────────────────────────────────────────────
function isListType(block: Block) {
  return (
    block.type === BlockType.BULLET_LIST || block.type === BlockType.NUMBER_LIST
  );
}

// ── RecursiveBlock ─────────────────────────────────────────────────────────────
interface RecursiveBlockProps {
  block: Block;
  onEnter?: () => void;
  onBackspaceEmpty?: () => void;
  onSlashCommand?: (type: BlockType) => void;
}

function RecursiveBlock({
  block,
  onEnter,
  onBackspaceEmpty,
  onSlashCommand,
}: RecursiveBlockProps) {
  const api = useBlocksApi();
  const { setFocusBlockId } = usePageBlocks();
  const [children, setChildren] = useState<Block[]>([]);

  useEffect(() => {
    if (!block.hasChildren) return;
    api.listChildren(block.id).then(setChildren).catch(console.error);
  }, [api, block.id, block.hasChildren]);

  // ── parent block Enter ──────────────────────────────────────────────────────
  // For list types: creates the first (or next) child.
  // For other types: delegates to the passed onEnter (BlockList root handler).
  const handleParentEnter = useCallback(async () => {
    if (isListType(block)) {
      const lastChild = children[children.length - 1];
      const newChild = await api.create({
        pageId: block.pageId,
        parentId: block.id,
        type: block.type,
        content: "",
        afterBlockId: lastChild?.id,
      });
      setChildren((prev) => [...prev, newChild]);
      setFocusBlockId(newChild.id);
    } else {
      onEnter?.();
    }
  }, [block, children, api, setFocusBlockId, onEnter]);

  // ── list parent Backspace ───────────────────────────────────────────────────
  // If children exist → focus first child so user can work down from there.
  // If no children → delete the parent block (same as normal empty-block delete).
  const handleListParentBackspace = useCallback(() => {
    if (children.length > 0) {
      setFocusBlockId(children[0].id);
    } else {
      onBackspaceEmpty?.();
    }
  }, [children, setFocusBlockId, onBackspaceEmpty]);

  // ── child block Enter → create sibling after current child ─────────────────
  const handleChildEnter = useCallback(
    (child: Block) => async () => {
      const newChild = await api.create({
        pageId: child.pageId,
        parentId: child.parentId,
        type: child.type,
        content: "",
        afterBlockId: child.id,
      });
      setChildren((prev) => {
        const idx = prev.findIndex((c) => c.id === child.id);
        const next = [...prev];
        next.splice(idx + 1, 0, newChild);
        return next;
      });
      setFocusBlockId(newChild.id);
    },
    [api, setFocusBlockId],
  );

  // ── child block Backspace on empty → delete and focus prev/parent ───────────
  const handleChildBackspaceEmpty = useCallback(
    (child: Block) => async () => {
      await api.delete(child.id);
      setChildren((prev) => {
        const idx = prev.findIndex((c) => c.id === child.id);
        const remaining = prev.filter((c) => c.id !== child.id);
        if (idx > 0) {
          setFocusBlockId(prev[idx - 1].id);
        } else {
          // Focus parent; it will appear as placeholder in the list
          setFocusBlockId(block.id);
        }
        return remaining;
      });
    },
    [api, block.id, setFocusBlockId],
  );

  // ── List rendering ──────────────────────────────────────────────────────────
  if (isListType(block)) {
    const ListTag = block.type === BlockType.BULLET_LIST ? "ul" : "ol";
    const listClass =
      block.type === BlockType.BULLET_LIST ? "list-disc" : "list-decimal";

    return (
      <ListTag className={`${listClass} pl-6 space-y-0.5 my-0.5`}>
        {/* When there are no children the parent IS the single editable item */}
        {children.length === 0 && (
          <BlockFactory
            block={block}
            onEnter={handleParentEnter}
            onBackspaceEmpty={handleListParentBackspace}
          />
        )}
        {/* Children are the real visible list items */}
        {children.map((child) => (
          <BlockFactory
            key={child.id}
            block={child}
            onEnter={handleChildEnter(child)}
            onBackspaceEmpty={handleChildBackspaceEmpty(child)}
          />
        ))}
      </ListTag>
    );
  }

  // ── Default (non-list) rendering ────────────────────────────────────────────
  return (
    <div>
      <BlockFactory
        block={block}
        onEnter={handleParentEnter}
        onBackspaceEmpty={onBackspaceEmpty}
        onSlashCommand={onSlashCommand}
      />
      {children.length > 0 && (
        <div className="ml-4">
          {children.map((child) => (
            <RecursiveBlock
              key={child.id}
              block={child}
              onEnter={handleChildEnter(child)}
              onBackspaceEmpty={handleChildBackspaceEmpty(child)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── BlockList ──────────────────────────────────────────────────────────────────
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
  const { addBlock, addChildBlock, deleteBlock, updateBlock, setFocusBlockId } =
    usePageBlocks();

  // Enter on a root block → new TEXT block inserted immediately after
  const handleRootEnter = useCallback(
    (block: Block) => async () => {
      const newBlock = await addBlock({
        type: BlockType.TEXT,
        content: "",
        afterBlockId: block.id,
      });
      setFocusBlockId(newBlock.id);
    },
    [addBlock, setFocusBlockId],
  );

  // Backspace on an empty root block → delete it and focus the previous one
  const handleRootBackspaceEmpty = useCallback(
    (block: Block) => async () => {
      const idx = blocks.findIndex((b) => b.id === block.id);
      await deleteBlock(block.id);
      if (idx > 0) {
        setFocusBlockId(blocks[idx - 1].id);
      }
    },
    [blocks, deleteBlock, setFocusBlockId],
  );

  // "/" slash command on a TEXT block → convert block type in place
  const handleConvertBlock = useCallback(
    (block: Block) => async (type: BlockType) => {
      console.log("Converting block", block.id, "to type", type);
      if (type === BlockType.BULLET_LIST || type === BlockType.NUMBER_LIST) {
        // Convert to list: update type, then immediately add first child
        await updateBlock(block.id, { type, content: "" });
        const child = await addChildBlock(block.id, { type, content: "" });
        setFocusBlockId(child.id);
      } else {
        await updateBlock(block.id, { type, content: "" });
        setFocusBlockId(block.id);
      }
    },
    [updateBlock, addChildBlock, setFocusBlockId],
  );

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
        <RecursiveBlock
          key={block.id}
          block={block}
          onEnter={handleRootEnter(block)}
          onBackspaceEmpty={handleRootBackspaceEmpty(block)}
          // Only offer slash-convert for non-list root blocks
          onSlashCommand={handleConvertBlock(block)}
        />
      ))}
      <BlockInserter />
      {isLoading && (
        <p className="text-xs text-neutral-400 mt-4">Chargement…</p>
      )}
    </div>
  );
}
