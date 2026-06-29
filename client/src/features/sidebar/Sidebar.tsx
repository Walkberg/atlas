import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { usePages } from "@/features/pages";
import { useTabs } from "@/features/tabs";
import { PlusIcon, FileTextIcon } from "lucide-react";
import type { Page } from "@/features/pages";

interface SidebarPageItemProps {
  page: Page;
  indent?: boolean;
  onNavigate: (id: string, title: string) => void;
}

function SidebarPageItem({ page, indent, onNavigate }: SidebarPageItemProps) {
  return (
    <button
      onClick={() => onNavigate(page.id, page.title)}
      className={`w-full flex items-center gap-2 py-1.5 text-sm text-neutral-700 hover:bg-neutral-200 transition-colors text-left ${indent ? "pl-7 pr-3" : "px-3"}`}
    >
      {page.icon ? (
        <span className="text-sm leading-none shrink-0 w-3.25 text-center">
          {page.icon}
        </span>
      ) : (
        <FileTextIcon size={13} className="text-neutral-400 shrink-0" />
      )}
      <span className="truncate">{page.title || "Sans titre"}</span>
    </button>
  );
}

export function Sidebar() {
  const { pages, isLoading, create } = usePages();
  const { openTab } = useTabs();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const handleCreate = useCallback(async () => {
    setCreating(true);
    try {
      const id = await create("Nouvelle page");
      openTab({ pageId: id, title: "Nouvelle page" });
      navigate(`/notes/${id}`);
    } finally {
      setCreating(false);
    }
  }, [create, openTab, navigate]);

  return (
    <aside className="w-56 flex-shrink-0 border-r border-neutral-200 bg-neutral-50 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-neutral-200">
        <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
          Pages
        </span>
        <button
          onClick={handleCreate}
          disabled={creating}
          className="p-1 rounded hover:bg-neutral-200 text-neutral-500 hover:text-neutral-700 transition-colors"
          title="Nouvelle page"
        >
          <PlusIcon size={14} />
        </button>
      </div>

      {/* Page list */}
      <div className="flex-1 overflow-y-auto py-1">
        {isLoading && (
          <p className="px-4 py-2 text-xs text-neutral-400">Chargement…</p>
        )}
        {!isLoading &&
          pages.filter((p) => !p.parentId && !p.isArchived).length === 0 && (
            <p className="px-4 py-2 text-xs text-neutral-400">Aucune page</p>
          )}
        {pages
          .filter((p) => !p.parentId && !p.isArchived)
          .map((page) => (
            <div key={page.id}>
              <SidebarPageItem
                page={page}
                onNavigate={(id, title) => {
                  openTab({ pageId: id, title });
                  navigate(`/notes/${id}`);
                }}
              />
              {/* Sub-pages */}
              {pages
                .filter(
                  (child) => child.parentId === page.id && !child.isArchived,
                )
                .map((child) => (
                  <SidebarPageItem
                    key={child.id}
                    page={child}
                    indent
                    onNavigate={(id, title) => {
                      openTab({ pageId: id, title });
                      navigate(`/notes/${id}`);
                    }}
                  />
                ))}
            </div>
          ))}
      </div>
    </aside>
  );
}
