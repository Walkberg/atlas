import { useState, useRef, useEffect } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { SelectOption } from "../../types";

export const SELECT_COLORS = [
  { name: "Gris", value: "#e5e7eb" },
  { name: "Rouge", value: "#fca5a5" },
  { name: "Orange", value: "#fdba74" },
  { name: "Jaune", value: "#fde68a" },
  { name: "Vert", value: "#86efac" },
  { name: "Bleu", value: "#93c5fd" },
  { name: "Violet", value: "#c4b5fd" },
  { name: "Rose", value: "#f9a8d4" },
] as const;

interface OptionEditorProps {
  option: SelectOption;
  onUpdate: (data: { label?: string; color?: string }) => Promise<void>;
  onDelete: () => Promise<void>;
  onClose: () => void;
}

function OptionEditor({
  option,
  onUpdate,
  onDelete,
  onClose,
}: OptionEditorProps) {
  const [label, setLabel] = useState(option.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const commitLabel = async () => {
    const trimmed = label.trim();
    if (trimmed && trimmed !== option.label) {
      await onUpdate({ label: trimmed });
    }
  };

  return (
    <div className="p-2 w-56 space-y-2">
      <div className="flex items-center gap-1">
        <input
          ref={inputRef}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={commitLabel}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void commitLabel();
            }
            if (e.key === "Escape") onClose();
          }}
          className="flex-1 text-sm border rounded px-2 py-1 outline-none focus:ring-1 focus:ring-ring"
          placeholder="Nom de l'option"
        />
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground p-0.5"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-8 gap-1">
        {SELECT_COLORS.map((c) => (
          <button
            key={c.value}
            title={c.name}
            onClick={() => void onUpdate({ color: c.value })}
            className="w-5 h-5 rounded-full border-2 transition-transform hover:scale-110"
            style={{
              backgroundColor: c.value,
              borderColor: option.color === c.value ? "#374151" : "transparent",
            }}
          />
        ))}
      </div>
      <button
        onClick={() => void onDelete()}
        className="flex items-center gap-1.5 text-xs text-destructive hover:bg-destructive/10 rounded px-1.5 py-1 w-full"
      >
        <Trash2 className="h-3 w-3" />
        Supprimer l'option
      </button>
    </div>
  );
}

interface SelectCellProps {
  optionId: string | null;
  options: SelectOption[];
  onChange: (v: string | null) => void;
  onCreateOption: (label: string) => Promise<SelectOption>;
  onUpdateOption: (
    id: string,
    data: { label?: string; color?: string },
  ) => Promise<void>;
  onDeleteOption: (id: string) => Promise<void>;
}

export function SelectCell({
  optionId,
  options,
  onChange,
  onCreateOption,
  onUpdateOption,
  onDeleteOption,
}: SelectCellProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null);

  const selected = options.find((o) => o.id === optionId) ?? null;

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase()),
  );
  const exactMatch = options.some(
    (o) => o.label.toLowerCase() === search.trim().toLowerCase(),
  );

  const handleSelect = (id: string | null) => {
    onChange(id);
    setOpen(false);
    setSearch("");
  };

  const handleCreate = async () => {
    const trimmed = search.trim();
    if (!trimmed) return;
    const newOption = await onCreateOption(trimmed);
    onChange(newOption.id);
    setOpen(false);
    setSearch("");
  };

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) {
          setSearch("");
          setEditingOptionId(null);
        }
      }}
    >
      <PopoverTrigger asChild>
        <button className="w-full h-full min-h-[32px] text-left px-2 flex items-center focus:outline-none">
          {selected ? (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
              style={{ backgroundColor: selected.color, color: "#111827" }}
            >
              {selected.label}
            </span>
          ) : (
            <span className="text-muted-foreground text-xs">Vide</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-64" align="start">
        {editingOptionId ? (
          <OptionEditor
            option={options.find((o) => o.id === editingOptionId)!}
            onUpdate={(data) => onUpdateOption(editingOptionId, data)}
            onDelete={async () => {
              await onDeleteOption(editingOptionId);
              if (optionId === editingOptionId) onChange(null);
              setEditingOptionId(null);
            }}
            onClose={() => setEditingOptionId(null)}
          />
        ) : (
          <Command>
            <CommandInput
              placeholder="Rechercher ou créer…"
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              {filtered.length === 0 && search.trim() === "" && (
                <CommandEmpty>Aucune option — tapez pour créer</CommandEmpty>
              )}
              {filtered.length === 0 && search.trim() !== "" && !exactMatch && (
                <CommandEmpty>Aucun résultat</CommandEmpty>
              )}
              <CommandGroup>
                {filtered.map((option) => (
                  <CommandItem
                    key={option.id}
                    value={option.id}
                    onSelect={() => handleSelect(option.id)}
                    className="flex items-center gap-2 pr-1"
                  >
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium flex-1"
                      style={{
                        backgroundColor: option.color,
                        color: "#111827",
                      }}
                    >
                      {option.label}
                    </span>
                    {optionId === option.id && (
                      <Check className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingOptionId(option.id);
                      }}
                      className="text-muted-foreground hover:text-foreground p-0.5 rounded shrink-0"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </CommandItem>
                ))}
              </CommandGroup>
              {search.trim() !== "" && !exactMatch && (
                <CommandGroup>
                  <CommandItem
                    value={`__create__${search}`}
                    onSelect={() => void handleCreate()}
                    className="flex items-center gap-2"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>
                      Créer{" "}
                      <span className="font-medium">«{search.trim()}»</span>
                    </span>
                  </CommandItem>
                </CommandGroup>
              )}
              {selected && (
                <CommandGroup>
                  <CommandItem
                    value="__clear__"
                    onSelect={() => handleSelect(null)}
                    className="text-muted-foreground"
                  >
                    <X className="h-3.5 w-3.5 mr-2" />
                    Effacer la sélection
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  );
}
