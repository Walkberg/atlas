import { useParams } from "react-router-dom";
import { useEffect, useRef } from "react";
import {
  PageBlocksProvider,
  usePageBlocks,
  BlockList,
} from "@/features/blocks";
import { useTabs } from "@/features/tabs";
import { usePages } from "@/features/pages";
import { Button } from "@/components/ui/button";

function PageContent({ pageId }: { pageId: string }) {
  const { blocks, isLoading, nextCursor, loadMore } = usePageBlocks();
  const { pages, updateTitle } = usePages();
  const { openTab } = useTabs();
  const titleRef = useRef<HTMLHeadingElement>(null);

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

  return (
    <div className="flex flex-col h-full">
      <div className="px-16 pt-12 pb-2">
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
