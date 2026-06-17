import { useParams } from "react-router-dom";
import { useEffect } from "react";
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
  const { pages } = usePages();
  const { openTab } = useTabs();

  const page = pages.find((p) => p.id === pageId);

  useEffect(() => {
    if (page) {
      openTab({ pageId: page.id, title: page.title });
    }
  }, [page, openTab]);

  return (
    <div className="flex flex-col h-full">
      {/* Page title */}
      <div className="px-16 pt-12 pb-2">
        <h1 className="text-4xl font-bold text-neutral-900 outline-none">
          {page?.title ?? "Sans titre"}
        </h1>
      </div>
      <Button variant="outline">Button</Button>

      {/* Block list with infinite scroll */}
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
