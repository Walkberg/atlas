import { useState } from "react";
import { KanbanSquare, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useDatabase } from "../providers/database-provider";
import type { DatabaseView } from "../types";
import { PROPERTY_TYPES } from "./PropertyMenu";

export const DatabaseLayoutSettings = () => {
  const [open, setOpen] = useState(false);
  const { properties, activeView, updateActiveView } = useDatabase();

  const viewType = activeView?.type ?? "TABLE";

  const groupByPropertyId = activeView?.config?.groupByPropertyId;

  const groupByProperty = properties.find((p) => p.id === groupByPropertyId);

  const switchViewType = (type: DatabaseView["type"]) => {
    if (type === viewType) return;
    let config = activeView?.config ?? {};
    if (type === "BOARD" && !config.groupByPropertyId) {
      const selectProp = properties.find((p) => p.type === "SELECT");
      const fallback = properties.find((p) => p.type !== "TITLE");
      config = {
        ...config,
        groupByPropertyId: selectProp?.id ?? fallback?.id ?? undefined,
      };
    }
    updateActiveView({ type, config });
  };

  const setGroupBy = (propertyId: string) => {
    updateActiveView({
      config: { ...(activeView?.config ?? {}), groupByPropertyId: propertyId },
    });
  };

  return (
    <div className="flex items-center gap-2">
      {/* Layout toggle */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            Layout
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-1" align="start">
          <div className="grid grid-cols-2 items-center rounded-md border overflow-hidden">
            <button
              type="button"
              onClick={() => switchViewType("TABLE")}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-sm transition-colors ${viewType === "TABLE" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              <Table2 className="size-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => switchViewType("BOARD")}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-sm transition-colors border-l ${viewType === "BOARD" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              <KanbanSquare className="size-3.5" />
              Board
            </button>
          </div>
          {viewType === "BOARD" && (
            <>
              <Button variant="outline" size="sm">
                <KanbanSquare className="size-4" />
                <span>
                  Grouper par <strong>{groupByProperty?.name ?? "—"}</strong>
                </span>
              </Button>
              <Command>
                <CommandInput placeholder="Propriété..." className="h-8" />
                <CommandList>
                  <CommandEmpty>Aucune propriété.</CommandEmpty>
                  <CommandGroup>
                    {properties
                      .filter((p) => p.type !== "TITLE")
                      .map((p) => {
                        const pt = PROPERTY_TYPES.find(
                          (t) => t.value === p.type,
                        );
                        const Icon = pt?.icon;
                        return (
                          <CommandItem
                            key={p.id}
                            value={p.name}
                            onSelect={() => setGroupBy(p.id)}
                            className={
                              p.id === groupByPropertyId ? "bg-accent" : ""
                            }
                          >
                            {Icon && (
                              <Icon className="size-4 text-muted-foreground" />
                            )}
                            {p.name}
                          </CommandItem>
                        );
                      })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
};
