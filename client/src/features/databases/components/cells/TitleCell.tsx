import { Button } from "@/components/ui/button";
import { FileTextIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function TitleCell({
  value,
  pageId,
  onChange,
}: {
  value: string;
  pageId: string;
  onChange: (v: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [val, setVal] = useState(value);

  const navigate = useNavigate();

  return (
    <div
      className="w-full h-full flex items-center px-2"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-center gap-2 flex-1 justify-center">
        <FileTextIcon size={13} className="text-neutral-400 flex-shrink-0" />
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={() => onChange(val)}
          className="w-full bg-transparent border-none outline-none font-medium"
          placeholder="Sans titre"
        />
      </div>

      <Button
        className={hovered ? "opacity-100" : "opacity-0"}
        variant="outline"
        onClick={() => {
          navigate(`/notes/${pageId}`);
        }}
      >
        Open
      </Button>
    </div>
  );
}
