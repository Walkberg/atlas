import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { BlockRendererProps } from "../block-factory/registry";
import { BlockType } from "../types";
import { useEditableBlock } from "./useEditableBlock";

const SLASH_OPTIONS = [
  { type: BlockType.TEXT, label: "Texte", description: "Un paragraphe simple" },
  {
    type: BlockType.H1,
    label: "Titre 1",
    description: "Grand titre de section",
  },
  {
    type: BlockType.H2,
    label: "Titre 2",
    description: "Titre de section moyen",
  },
  {
    type: BlockType.H3,
    label: "Titre 3",
    description: "Petit titre de section",
  },
  {
    type: BlockType.BULLET_LIST,
    label: "Liste à puces",
    description: "Liste non numérotée",
  },
  {
    type: BlockType.NUMBER_LIST,
    label: "Liste numérotée",
    description: "Liste avec numéros",
  },
  {
    type: BlockType.QUOTE,
    label: "Citation",
    description: "Mettre en valeur une citation",
  },
];

export function TextBlock({
  block,
  onEnter,
  onBackspaceEmpty,
  onSlashCommand,
}: BlockRendererProps) {
  const { ref, editableProps, slashMenu, isFocused } = useEditableBlock(
    block.id,
    block.content,
    {
      onEnter,
      onBackspaceEmpty,
      onSlashCommand,
    },
  );

  const filtered = SLASH_OPTIONS.filter(
    (o) =>
      slashMenu.filter === "" ||
      o.label.toLowerCase().includes(slashMenu.filter.toLowerCase()),
  );

  return (
    <div className="relative flex-1">
      {slashMenu.open && (
        <div
          className="absolute top-full mt-1 w-72 rounded-xl border bg-popover shadow-lg z-50"
          onMouseDown={(e) => e.preventDefault()}
        >
          <Command shouldFilter={false}>
            <CommandList>
              <CommandEmpty className="py-4 text-sm text-muted-foreground">
                Aucun résultat
              </CommandEmpty>
              <CommandGroup heading="Types de blocs">
                {filtered.map((opt) => (
                  <CommandItem
                    key={opt.type}
                    value={opt.type}
                    onSelect={() => slashMenu.onSelect(opt.type)}
                    className="flex flex-col items-start gap-0.5 cursor-pointer"
                  >
                    <span className="font-medium text-sm">{opt.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {opt.description}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      )}
      <input
        ref={ref as React.RefObject<HTMLInputElement>}
        {...editableProps}
        placeholder={isFocused ? "Appuyez sur / pour les commandes" : ""}
        className="min-h-[1.5em] text-sm leading-relaxed outline-none w-full"
      />
    </div>
  );
}
