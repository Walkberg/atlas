import { useNavigate } from "react-router-dom";
import { usePages } from "@/features/pages";
import { useTabs } from "@/features/tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface PageBreadcrumbProps {
  pageId: string;
}

export function PageBreadcrumb({ pageId }: PageBreadcrumbProps) {
  const { pages } = usePages();
  const { openTab } = useTabs();
  const navigate = useNavigate();

  const ancestors: { id: string; title: string; icon: string | null }[] = [];
  let currentId: string | null = pageId;

  const visited = new Set<string>();
  while (currentId) {
    if (visited.has(currentId)) break;
    visited.add(currentId);
    const page = pages.find((p) => p.id === currentId);
    if (!page) break;
    ancestors.unshift({ id: page.id, title: page.title, icon: page.icon });
    currentId = page.parentId ?? null;
  }

  if (ancestors.length < 2) return null;

  const currentPage = ancestors[ancestors.length - 1];
  const ancestorLinks = ancestors.slice(0, -1);

  return (
    <div className="px-16 pt-4 pb-0">
      <Breadcrumb>
        <BreadcrumbList>
          {ancestorLinks.map((ancestor, idx) => (
            <>
              <BreadcrumbItem key={ancestor.id}>
                <BreadcrumbLink
                  onClick={() => {
                    openTab({ pageId: ancestor.id, title: ancestor.title });
                    navigate(`/notes/${ancestor.id}`);
                  }}
                  className="flex items-center gap-1 cursor-pointer hover:text-neutral-900"
                >
                  {ancestor.icon && (
                    <span className="text-sm leading-none">
                      {ancestor.icon}
                    </span>
                  )}
                  <span>{ancestor.title || "Sans titre"}</span>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator key={`sep-${idx}`} />
            </>
          ))}
          <BreadcrumbItem>
            <BreadcrumbPage className="flex items-center gap-1">
              {currentPage.icon && (
                <span className="text-sm leading-none">{currentPage.icon}</span>
              )}
              <span>{currentPage.title || "Sans titre"}</span>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}
