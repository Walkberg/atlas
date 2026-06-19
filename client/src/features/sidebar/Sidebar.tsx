import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { usePages } from "@/features/pages";
import { useTabs } from "@/features/tabs";
import { PlusIcon, FileTextIcon, TrashIcon } from "lucide-react";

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
        {!isLoading && pages.length === 0 && (
          <p className="px-4 py-2 text-xs text-neutral-400">Aucune page</p>
        )}
        {pages.map((page) => (
          <button
            key={page.id}
            onClick={() => {
              openTab({ pageId: page.id, title: page.title });
              navigate(`/notes/${page.id}`);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-200 transition-colors text-left"
          >
            {page.icon ? (
              <span className="text-sm leading-none flex-shrink-0 w-[13px] text-center">
                {page.icon}
              </span>
            ) : (
              <FileTextIcon
                size={13}
                className="text-neutral-400 flex-shrink-0"
              />
            )}
            <span className="truncate">{page.title || "Sans titre"}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
