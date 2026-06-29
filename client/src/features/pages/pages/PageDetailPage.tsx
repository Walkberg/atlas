import { useParams, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import {
  PageBlocksProvider,
  usePageBlocks,
  BlockList,
} from "@/features/blocks";
import { useTabs } from "@/features/tabs";
import { usePages } from "@/features/pages";
import { PageHeader } from "./PageHeader";
import { PageBreadcrumb } from "./PageBreadcrumb";

function PageContent({ pageId }: { pageId: string }) {
  const { blocks, isLoading, nextCursor, loadMore } = usePageBlocks();
  const { pages, updateTitle, updateIcon } = usePages();
  const { openTab } = useTabs();
  const [searchParams] = useSearchParams();
  const autoFocus = searchParams.get("focus") === "title";

  const page = pages.find((p) => p.id === pageId);

  useEffect(() => {
    if (page) {
      openTab({ pageId: page.id, title: page.title });
    }
  }, [page, openTab]);

  return (
    <div className="flex flex-col h-full">
      {page?.parentId && <PageBreadcrumb pageId={pageId} />}
      <PageHeader
        title={page?.title ?? "Sans titre"}
        icon={page?.icon ?? null}
        autoFocus={autoFocus}
        onTitleChange={(title) => updateTitle(pageId, title)}
        onIconChange={(icon) => updateIcon(pageId, icon)}
      />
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
