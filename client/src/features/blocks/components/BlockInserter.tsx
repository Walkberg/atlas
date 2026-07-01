import { useRef, useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { BlockType } from "../types";
import { usePageBlocks } from "../providers/page-blocks-provider";
import { usePages } from "@/features/pages";
import { useTabs } from "@/features/tabs";

interface BlockTypeOption {
  type: BlockType;
  label: string;
  description: string;
}

const BLOCK_OPTIONS: BlockTypeOption[] = [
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
  {
    type: BlockType.DATABASE,
    label: "Base de données",
    description: "Tableau configurable avec propriétés",
  },
  {
    type: BlockType.PAGE,
    label: "Page",
    description: "Créer une sous-page",
  },
];

export function BlockInserter() {
  const { addBlock, addChildBlock, setFocusBlockId } = usePageBlocks();
  const { create } = usePages();
  const { openTab } = useTabs();
  const navigate = useNavigate();
  const { pageId } = useParams<{ pageId: string }>();
  const [value, setValue] = useState("");
  const [showCommand, setShowCommand] = useState(false);
  const [commandFilter, setCommandFilter] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const reset = useCallback(() => {
    setValue("");
    setShowCommand(false);
    setCommandFilter("");
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setValue(newVal);

    if (newVal.startsWith("/")) {
      setShowCommand(true);
      setCommandFilter(newVal.slice(1));
    } else {
      setShowCommand(false);
      setCommandFilter("");
    }
  }, []);

  const handleKeyDown = useCallback(
    async (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !showCommand) {
        e.preventDefault();
        const content = value.trim();
        if (!content) return;
        const block = await addBlock({ type: BlockType.TEXT, content });
        reset();
        setFocusBlockId(block.id);
      }
      if (e.key === "Escape") {
        reset();
        inputRef.current?.blur();
      }
    },
    [showCommand, value, addBlock, reset, setFocusBlockId],
  );

  const handleSelectType = useCallback(
    async (type: BlockType) => {
      if (type === BlockType.PAGE) {
        if (!pageId) return;
        reset();
        const newPageId = await create("Sans titre", pageId);
        await addBlock({ type: BlockType.PAGE, content: newPageId });
        openTab({ pageId: newPageId, title: "Sans titre" });
        navigate(`/notes/${newPageId}?focus=title`);
        return;
      }
      // For list types: create an empty parent container + first empty child
      if (type === BlockType.BULLET_LIST || type === BlockType.NUMBER_LIST) {
        const parent = await addBlock({ type, content: "" });
        const child = await addChildBlock(parent.id, { type, content: "" });
        reset();
        setFocusBlockId(child.id);
        return;
      }
      const block = await addBlock({ type, content: "" });
      reset();
      setFocusBlockId(block.id);
    },
    [
      addBlock,
      addChildBlock,
      reset,
      setFocusBlockId,
      create,
      pageId,
      openTab,
      navigate,
    ],
  );

  // Close command menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowCommand(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = BLOCK_OPTIONS.filter(
    (opt) =>
      commandFilter === "" ||
      opt.label.toLowerCase().includes(commandFilter.toLowerCase()),
  );

  return (
    <div ref={containerRef} className="relative mt-2">
      {/* Command dropdown - shown above the input */}
      {showCommand && (
        <div className="absolute bottom-full mb-1 w-72 rounded-xl border bg-popover shadow-lg z-50">
          <Command shouldFilter={false}>
            <CommandList>
              <CommandEmpty className="py-4 text-sm text-muted-foreground">
                Aucun résultat
              </CommandEmpty>
              <CommandGroup heading="Types de blocs">
                {filteredOptions.map((opt) => (
                  <CommandItem
                    key={opt.type}
                    value={opt.type}
                    onSelect={() => handleSelectType(opt.type)}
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
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false);
          if (!showCommand) reset();
        }}
        placeholder={
          isFocused
            ? "Appuyez sur / pour les commandes"
            : "Cliquez pour écrire…"
        }
        className="w-full bg-transparent text-sm text-neutral-700 placeholder:text-neutral-400 outline-none py-1.5"
      />
    </div>
  );
}
