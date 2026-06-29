import { useEffect, useRef, useState } from "react";
import { SmilePlus } from "lucide-react";
import { PageIconPicker } from "./PageIconPicker";

interface PageHeaderProps {
  title: string;
  icon: string | null;
  autoFocus?: boolean;
  onTitleChange: (title: string) => void;
  onIconChange: (icon: string | null) => void;
}

export function PageHeader({
  title,
  icon,
  autoFocus,
  onTitleChange,
  onIconChange,
}: PageHeaderProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const didAutoFocus = useRef(false);

  useEffect(() => {
    if (titleRef.current && titleRef.current.textContent !== title) {
      titleRef.current.textContent = title;
    }
  }, [title]);

  useEffect(() => {
    if (autoFocus && !didAutoFocus.current && titleRef.current) {
      didAutoFocus.current = true;
      const el = titleRef.current;
      el.focus();
      // Select all text so the user can replace "Sans titre" immediately
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [autoFocus]);

  const handleBlur = () => {
    const newTitle = titleRef.current?.textContent?.trim() ?? "";
    if (newTitle && newTitle !== title) {
      onTitleChange(newTitle);
    } else if (!newTitle && titleRef.current) {
      titleRef.current.textContent = title;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLHeadingElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      titleRef.current?.blur();
    }
  };

  return (
    <div
      className="px-16 pt-12 pb-2"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Existing icon */}
      {icon && (
        <div className="mb-3 group/icon relative inline-block">
          <PageIconPicker onSelect={onIconChange}>
            <button className="text-6xl leading-none cursor-pointer hover:opacity-80 transition-opacity">
              {icon}
            </button>
          </PageIconPicker>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onIconChange(null);
            }}
            className="absolute -top-1 -right-1 hidden group-hover/icon:flex size-4 items-center justify-center rounded-full bg-neutral-200 text-neutral-600 text-xs hover:bg-neutral-300"
          >
            ×
          </button>
        </div>
      )}

      {/* Add icon button (visible on hover when no icon) */}
      {!icon && (
        <div
          className={`mb-1 flex items-center gap-1 transition-opacity ${
            isHovering ? "opacity-100" : "opacity-0"
          }`}
        >
          <PageIconPicker onSelect={onIconChange}>
            <button className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer">
              <SmilePlus className="size-3.5" />
              Add icon
            </button>
          </PageIconPicker>
        </div>
      )}

      <h1
        ref={titleRef}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="text-4xl font-bold text-neutral-900 outline-none cursor-text"
      >
        {title}
      </h1>
    </div>
  );
}
