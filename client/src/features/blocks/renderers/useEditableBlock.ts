import { useRef, useEffect, useCallback } from "react";
import { usePageBlocks } from "../providers/page-blocks-provider";

export function useEditableBlock(blockId: string, initialContent: string) {
  const ref = useRef<HTMLElement>(null);
  const { focusBlockId, setFocusBlockId, updateBlockContent } = usePageBlocks();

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
      setFocusBlockId(null);
    }
  }, [focusBlockId, blockId, setFocusBlockId]);

  const handleBlur = useCallback(async () => {
    await updateBlockContent(blockId, ref.current?.textContent ?? "");
  }, [updateBlockContent, blockId]);

  return {
    ref,
    editableProps: {
      contentEditable: true as const,
      suppressContentEditableWarning: true,
      onBlur: handleBlur,
    },
  };
}
