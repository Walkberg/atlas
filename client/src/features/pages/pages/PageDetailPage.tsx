import { useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  PageBlocksProvider,
  usePageBlocks,
  BlockList,
} from "@/features/blocks";
import { useTabs } from "@/features/tabs";
import { usePages } from "@/features/pages";
import {
  EmojiPicker,
  EmojiPickerSearch,
  EmojiPickerContent,
  EmojiPickerFooter,
} from "@/components/ui/emoji-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SmilePlus } from "lucide-react";

function PageContent({ pageId }: { pageId: string }) {
  const { blocks, isLoading, nextCursor, loadMore } = usePageBlocks();
  const { pages, updateTitle, updateIcon } = usePages();
  const { openTab } = useTabs();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isHoveringHeader, setIsHoveringHeader] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const page = pages.find((p) => p.id === pageId);

  useEffect(() => {
    if (page) {
      openTab({ pageId: page.id, title: page.title });
    }
  }, [page, openTab]);

  // Sync the DOM content when page title changes externally
  useEffect(() => {
    if (titleRef.current && page) {
      if (titleRef.current.textContent !== page.title) {
        titleRef.current.textContent = page.title;
      }
    }
  }, [page?.title]);

  const handleTitleBlur = () => {
    const newTitle = titleRef.current?.textContent?.trim() ?? "";
    if (newTitle && newTitle !== page?.title) {
      updateTitle(pageId, newTitle);
    } else if (!newTitle && titleRef.current) {
      titleRef.current.textContent = page?.title ?? "";
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLHeadingElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      titleRef.current?.blur();
    }
  };

  const handleEmojiSelect = (emoji: { emoji: string }) => {
    updateIcon(pageId, emoji.emoji);
    setPickerOpen(false);
  };

  const handleRemoveIcon = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateIcon(pageId, null);
  };

  return (
    <div className="flex flex-col h-full">
      <div
        className="px-16 pt-12 pb-2"
        onMouseEnter={() => setIsHoveringHeader(true)}
        onMouseLeave={() => setIsHoveringHeader(false)}
      >
        {/* Icon display */}
        {page?.icon && (
          <div className="mb-3 group/icon relative inline-block">
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
              <PopoverTrigger asChild>
                <button className="text-6xl leading-none cursor-pointer hover:opacity-80 transition-opacity">
                  {page.icon}
                </button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-fit" align="start">
                <EmojiPicker onEmojiSelect={handleEmojiSelect}>
                  <EmojiPickerSearch />
                  <EmojiPickerContent />
                  <EmojiPickerFooter />
                </EmojiPicker>
              </PopoverContent>
            </Popover>
            <button
              onClick={handleRemoveIcon}
              className="absolute -top-1 -right-1 hidden group-hover/icon:flex size-4 items-center justify-center rounded-full bg-neutral-200 text-neutral-600 text-xs hover:bg-neutral-300"
            >
              ×
            </button>
          </div>
        )}

        {/* "Add icon" hover action */}
        {!page?.icon && (
          <div
            className={`mb-1 flex items-center gap-1 transition-opacity ${
              isHoveringHeader ? "opacity-100" : "opacity-0"
            }`}
          >
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
              <PopoverTrigger asChild>
                <button className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer">
                  <SmilePlus className="size-3.5" />
                  Add icon
                </button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-fit" align="start">
                <EmojiPicker onEmojiSelect={handleEmojiSelect}>
                  <EmojiPickerSearch />
                  <EmojiPickerContent />
                  <EmojiPickerFooter />
                </EmojiPicker>
              </PopoverContent>
            </Popover>
          </div>
        )}

        <h1
          ref={titleRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTitleBlur}
          onKeyDown={handleTitleKeyDown}
          className="text-4xl font-bold text-neutral-900 outline-none cursor-text"
        >
          {page?.title ?? "Sans titre"}
        </h1>
      </div>
      <BlockList
        blocks={blocks}
        isLoading={isLoading}
        nextCursor={nextCursor}
        loadMore={loadMore}
      />
    </div>
  );
}

export function PageDetailPage() {
  const { pageId } = useParams<{ pageId: string }>();

  if (!pageId) return null;

  return (
    <PageBlocksProvider pageId={pageId}>
      <PageContent pageId={pageId} />
    </PageBlocksProvider>
  );
}
