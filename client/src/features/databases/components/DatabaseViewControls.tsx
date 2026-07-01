import { useState } from "react";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  Filter,
  ListFilter,
  Plus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDatabase } from "../providers/database-provider";
import type {
  DatabaseFilter,
  DatabaseFilterOperator,
  DatabaseProperty,
  DatabaseSort,
  DatabaseSortDirection,
} from "../types";
import { PROPERTY_TYPES } from "./PropertyMenu";
import { DatabaseLabelUpdater } from "./DatabaseLabelUpdater";
import { DatabaseLayoutSettings } from "./DatabaseLayoutSettings";

const FILTER_OPERATORS: Array<{
  value: DatabaseFilterOperator;
  label: string;
  types?: string[]; // if set, only show for these property types
}> = [
  { value: "equals", label: "Egal a" },
  { value: "notEquals", label: "Different de" },
  { value: "contains", label: "Contient" },
  { value: "isAnyOf", label: "Est l'un de", types: ["SELECT", "MULTI_SELECT"] },
  { value: "isEmpty", label: "Vide" },
  { value: "isNotEmpty", label: "Non vide" },
];

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

function PropertyPicker({
  properties,
  selectedPropertyId,
  onSelect,
}: {
  properties: DatabaseProperty[];
  selectedPropertyId: string;
  onSelect: (propertyId: string) => void;
}) {
  const selectedProperty = properties.find(
    (property) => property.id === selectedPropertyId,
  );
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="w-full justify-start">
          <span className="truncate">
            {selectedProperty?.name ?? "Propriete"}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-1" align="start">
        <Command>
          <CommandInput
            placeholder="Choisir une propriete..."
            className="h-8"
          />
          <CommandList>
            <CommandEmpty>Aucune propriete.</CommandEmpty>
            <CommandGroup>
              {properties.map((property) => {
                const propertyType = PROPERTY_TYPES.find(
                  (type) => type.value === property.type,
                );
                const Icon = propertyType?.icon;

                return (
                  <CommandItem
                    key={property.id}
                    value={property.name}
                    onSelect={() => {
                      onSelect(property.id);
                      setOpen(false);
                    }}
                  >
                    {Icon && <Icon className="size-4 text-muted-foreground" />}
                    <span className="truncate">{property.name}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function FilterValueInput({
  filter,
  property,
  onChange,
}: {
  filter: DatabaseFilter;
  property: DatabaseProperty | undefined;
  onChange: (value: DatabaseFilter["value"]) => void;
}) {
  if (filter.operator === "isEmpty" || filter.operator === "isNotEmpty") {
    return <div className="h-8" />;
  }

  if (property?.type === "CHECKBOX") {
    return (
      <select
        value={String(filter.value ?? false)}
        onChange={(event) => onChange(event.target.value === "true")}
        className="h-8 rounded-md border bg-background px-2 text-sm outline-none"
      >
        <option value="true">Coche</option>
        <option value="false">Non coche</option>
      </select>
    );
  }

  if (property?.type === "NUMBER") {
    return (
      <Input
        type="number"
        value={filter.value === null ? "" : String(filter.value)}
        onChange={(event) =>
          onChange(
            event.target.value === "" ? null : Number(event.target.value),
          )
        }
        className="h-8"
        placeholder="Valeur"
      />
    );
  }

  if (property?.type === "SELECT") {
    if (filter.operator === "isAnyOf") {
      const selectedIds = Array.isArray(filter.value)
        ? (filter.value as string[])
        : [];
      return (
        <div className="flex flex-wrap gap-1 border rounded-md p-1.5 min-h-[32px] col-span-full">
          {property.selectOptions.length === 0 && (
            <span className="text-xs text-muted-foreground">
              Aucune option disponible
            </span>
          )}
          {property.selectOptions.map((option) => {
            const isChecked = selectedIds.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  const next = isChecked
                    ? selectedIds.filter((id) => id !== option.id)
                    : [...selectedIds, option.id];
                  onChange(next);
                }}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border-2 transition-all"
                style={{
                  backgroundColor: option.color,
                  color: "#111827",
                  borderColor: isChecked ? "#374151" : "transparent",
                  opacity: isChecked ? 1 : 0.5,
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      );
    }
  }

  return (
    <Input
      value={String(filter.value ?? "")}
      onChange={(event) => onChange(event.target.value)}
      className="h-8"
      placeholder="Valeur"
    />
  );
}

export function DatabaseViewControls() {
  const { properties, activeView, updateActiveView } = useDatabase();
  const filters = activeView?.filters ?? [];
  const sorts = activeView?.sorts ?? [];
  const viewType = activeView?.type ?? "TABLE";

  const firstProperty = properties[0];

  const setFilters = (nextFilters: DatabaseFilter[]) => {
    updateActiveView({ filters: nextFilters });
  };

  const setSorts = (nextSorts: DatabaseSort[]) => {
    updateActiveView({ sorts: nextSorts });
  };

  const addFilter = () => {
    if (!firstProperty) return;
    setFilters([
      ...filters,
      {
        id: makeId(),
        propertyId: firstProperty.id,
        operator: "contains",
        value: "",
      },
    ]);
  };

  const addSort = () => {
    if (!firstProperty) return;
    setSorts([
      ...sorts,
      {
        id: makeId(),
        propertyId: firstProperty.id,
        direction: "asc",
      },
    ]);
  };

  return (
    <div className="flex flex-row flex-wrap items-center gap-2 border-x border-t rounded-t-md bg-background px-2 py-2">
      <DatabaseLabelUpdater />
      <DatabaseLayoutSettings />
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" aria-label="Filtrer les lignes">
            <Filter className="size-4" />
            <span>Filtrer</span>
            {filters.length > 0 && (
              <span className="ml-1 rounded bg-muted px-1.5 text-xs">
                {filters.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[min(36rem,calc(100vw-2rem))] gap-3"
          align="start"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <ListFilter className="size-4" />
              Filtres
            </div>
            <Button variant="ghost" size="sm" onClick={addFilter}>
              <Plus className="size-4" />
              Ajouter
            </Button>
          </div>

          {filters.length === 0 ? (
            <div className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
              Aucun filtre actif.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filters.map((filter) => {
                const property = properties.find(
                  (item) => item.id === filter.propertyId,
                );

                return (
                  <div
                    key={filter.id}
                    className={`grid gap-2 ${filter.operator === "isAnyOf" ? "sm:grid-cols-[1fr_9rem_2rem]" : "sm:grid-cols-[1fr_9rem_1fr_2rem]"}`}
                  >
                    <PropertyPicker
                      properties={properties}
                      selectedPropertyId={filter.propertyId}
                      onSelect={(propertyId) => {
                        const newProp = properties.find(
                          (p) => p.id === propertyId,
                        );
                        const currentOp = filter.operator;
                        const opStillValid = FILTER_OPERATORS.some(
                          (op) =>
                            op.value === currentOp &&
                            (!op.types ||
                              op.types.includes(newProp?.type ?? "")),
                        );
                        setFilters(
                          filters.map((item) =>
                            item.id === filter.id
                              ? {
                                  ...item,
                                  propertyId,
                                  operator: opStillValid
                                    ? currentOp
                                    : "contains",
                                  value: "",
                                }
                              : item,
                          ),
                        );
                      }}
                    />
                    <select
                      value={filter.operator}
                      onChange={(event) =>
                        setFilters(
                          filters.map((item) =>
                            item.id === filter.id
                              ? {
                                  ...item,
                                  operator: event.target
                                    .value as DatabaseFilterOperator,
                                  value:
                                    event.target.value === "isAnyOf" ? [] : "",
                                }
                              : item,
                          ),
                        )
                      }
                      className="h-8 rounded-md border bg-background px-2 text-sm outline-none"
                    >
                      {FILTER_OPERATORS.filter(
                        (op) =>
                          !op.types ||
                          op.types.includes(
                            properties.find((p) => p.id === filter.propertyId)
                              ?.type ?? "",
                          ),
                      ).map((operator) => (
                        <option key={operator.value} value={operator.value}>
                          {operator.label}
                        </option>
                      ))}
                    </select>
                    <FilterValueInput
                      filter={filter}
                      property={property}
                      onChange={(value) =>
                        setFilters(
                          filters.map((item) =>
                            item.id === filter.id ? { ...item, value } : item,
                          ),
                        )
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Supprimer le filtre"
                      onClick={() =>
                        setFilters(
                          filters.filter((item) => item.id !== filter.id),
                        )
                      }
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" aria-label="Trier les lignes">
            <ArrowDownAZ className="size-4" />
            <span>Trier</span>
            {sorts.length > 0 && (
              <span className="ml-1 rounded bg-muted px-1.5 text-xs">
                {sorts.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[min(32rem,calc(100vw-2rem))] gap-3"
          align="start"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <ArrowUpAZ className="size-4" />
              Tris
            </div>
            <Button variant="ghost" size="sm" onClick={addSort}>
              <Plus className="size-4" />
              Ajouter
            </Button>
          </div>

          {sorts.length === 0 ? (
            <div className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
              Aucun tri actif.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {sorts.map((sort) => (
                <div
                  key={sort.id}
                  className="grid gap-2 sm:grid-cols-[1fr_9rem_2rem]"
                >
                  <PropertyPicker
                    properties={properties}
                    selectedPropertyId={sort.propertyId}
                    onSelect={(propertyId) =>
                      setSorts(
                        sorts.map((item) =>
                          item.id === sort.id ? { ...item, propertyId } : item,
                        ),
                      )
                    }
                  />
                  <select
                    value={sort.direction}
                    onChange={(event) =>
                      setSorts(
                        sorts.map((item) =>
                          item.id === sort.id
                            ? {
                                ...item,
                                direction: event.target
                                  .value as DatabaseSortDirection,
                              }
                            : item,
                        ),
                      )
                    }
                    className="h-8 rounded-md border bg-background px-2 text-sm outline-none"
                  >
                    <option value="asc">Croissant</option>
                    <option value="desc">Decroissant</option>
                  </select>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Supprimer le tri"
                    onClick={() =>
                      setSorts(sorts.filter((item) => item.id !== sort.id))
                    }
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
