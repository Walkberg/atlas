import { useRef, useEffect, useCallback, useState } from "react";
import { usePageBlocks } from "../providers/page-blocks-provider";
import type { BlockType } from "../types";

interface UseEditableBlockOptions {
  onEnter?: () => void;
  onBackspaceEmpty?: () => void;
  onSlashCommand?: (type: BlockType) => void;
}

export function useEditableBlock(
  blockId: string,
  initialContent: string,
  options?: UseEditableBlockOptions,
) {
  const ref = useRef<HTMLElement>(null);
  const { focusBlockId, setFocusBlockId, updateBlockContent } = usePageBlocks();
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState("");

  // Set initial text content once on mount (avoids React fighting contentEditable)
  useEffect(() => {
    if (ref.current) ref.current.textContent = initialContent;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-focus when this block is the newly created one
  useEffect(() => {
    if (focusBlockId === blockId && ref.current) {
      ref.current.focus();
      // Place cursor at end
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(ref.current);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
      //setFocusBlockId(null);
    }
  }, [focusBlockId, blockId, setFocusBlockId]);

  const handleBlur = useCallback(async () => {
    await updateBlockContent(blockId, ref.current?.textContent ?? "");
    setSlashMenuOpen(false);
    setSlashFilter("");
  }, [updateBlockContent, blockId]);

  const closeSlashMenu = useCallback(() => {
    setSlashMenuOpen(false);
    setSlashFilter("");
  }, []);

  const handleKeyDown = useCallback(
    async (e: React.KeyboardEvent<HTMLElement>) => {
      // Handle slash menu navigation first
      if (slashMenuOpen) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeSlashMenu();
        } else if (e.key === "Backspace" && slashFilter === "") {
          closeSlashMenu();
        } else if (
          e.key.length === 1 &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey
        ) {
          e.preventDefault();
          setSlashFilter((prev) => prev + e.key);
        }
        return;
      }

      // Open slash menu when "/" is typed in an empty block
      if (
        e.key === "/" &&
        ref.current?.textContent === "" &&
        options?.onSlashCommand
      ) {
        e.preventDefault();
        setSlashMenuOpen(true);
        setSlashFilter("");
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        await updateBlockContent(blockId, ref.current?.textContent ?? "");
        options?.onEnter?.();
      } else if (e.key === "Backspace" && ref.current?.textContent === "") {
        e.preventDefault();
        options?.onBackspaceEmpty?.();
      }
    },
    [
      blockId,
      updateBlockContent,
      options,
      slashMenuOpen,
      slashFilter,
      closeSlashMenu,
    ],
  );

  return {
    ref,
    editableProps: {
      contentEditable: true as const,
      suppressContentEditableWarning: true,
      tabIndex: 0,
      onBlur: handleBlur,
      onKeyDown: handleKeyDown,
      onFocus: () => setFocusBlockId(blockId),
    },
    isFocused: focusBlockId === blockId,
    slashMenu: {
      open: slashMenuOpen,
      filter: slashFilter,
      close: closeSlashMenu,
      onSelect: (type: BlockType) => {
        closeSlashMenu();
        console.log("Slash command selected:", type);
        options?.onSlashCommand?.(type);
      },
    },
  };
}
