import { useNavigate } from "react-router-dom";
import { useTabs } from "../providers/tabs-provider";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function TabBar() {
  const { tabs, activePageId, closeTab, activateTab } = useTabs();
  const navigate = useNavigate();

  if (tabs.length === 0) return null;

  return (
    <div className="flex items-end h-9 border-b border-neutral-200 bg-white overflow-x-auto flex-shrink-0">
      {tabs.map((tab) => {
        const isActive = tab.pageId === activePageId;
        return (
          <div
            key={tab.pageId}
            className={cn(
              "flex items-center gap-1.5 px-3 h-full text-sm border-r border-neutral-200 cursor-pointer group min-w-0 max-w-[180px] flex-shrink-0",
              isActive
                ? "bg-white text-neutral-900 border-b-2 border-b-blue-500"
                : "bg-neutral-50 text-neutral-500 hover:bg-neutral-100",
            )}
            onClick={() => {
              activateTab(tab.pageId);
              navigate(`/notes/${tab.pageId}`);
            }}
          >
            <span className="truncate text-xs">
              {tab.title || "Sans titre"}
            </span>
            <button
              className="ml-auto p-0.5 rounded hover:bg-neutral-200 opacity-0 group-hover:opacity-100 flex-shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.pageId);
              }}
            >
              <XIcon size={10} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
