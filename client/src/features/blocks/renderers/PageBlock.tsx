import { FileTextIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Block } from "../types";
import { usePages } from "@/features/pages";
import { useTabs } from "@/features/tabs";

export function PageBlock({ block }: { block: Block }) {
  const { pages } = usePages();
  const { openTab } = useTabs();
  const navigate = useNavigate();

  const page = pages.find((p) => p.id === block.content);

  const handleClick = () => {
    if (!page) return;
    openTab({ pageId: page.id, title: page.title });
    navigate(`/notes/${page.id}`);
  };

  const title = page?.title ?? "Sans titre";
  const icon = page?.icon ?? null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
      className="flex items-center gap-2 px-1 py-1 rounded hover:bg-neutral-100 cursor-pointer transition-colors group"
    >
      <span className="shrink-0 w-5 h-5 flex items-center justify-center text-base leading-none">
        {icon ? (
          icon
        ) : (
          <FileTextIcon className="size-4 text-neutral-400 group-hover:text-neutral-600 transition-colors" />
        )}
      </span>
      <span className="text-sm text-neutral-800 font-medium">{title}</span>
    </div>
  );
}
