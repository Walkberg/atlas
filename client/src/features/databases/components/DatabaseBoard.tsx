import { useMemo } from "react";
import { useDatabase } from "../providers/database-provider";
import { DatabaseViewControls } from "./DatabaseViewControls";
import type {
  DatabaseRow,
  DatabaseProperty,
  SelectOption,
  CellValue,
} from "../types";
import { Button } from "@/components/ui/button";

interface BoardColumn {
  key: string;
  label: string;
  color?: string;
  rows: DatabaseRow[];
}

function buildColumns(
  rows: DatabaseRow[],
  property: DatabaseProperty | undefined,
): BoardColumn[] {
  if (!property) {
    return [{ key: "__none__", label: "Sans valeur", rows }];
  }

  if (property.type === "SELECT") {
    const optionMap = new Map<string, SelectOption>(
      property.selectOptions.map((o) => [o.id, o]),
    );

    const columnMap = new Map<string, BoardColumn>();

    for (const option of property.selectOptions) {
      columnMap.set(option.id, {
        key: option.id,
        label: option.label,
        color: option.color,
        rows: [],
      });
    }

    columnMap.set("__none__", {
      key: "__none__",
      label: "Sans valeur",
      rows: [],
    });

    for (const row of rows) {
      const cell = row.cells[property.id] as
        | { optionId?: string | null }
        | undefined;
      const optionId = cell?.optionId;
      if (optionId && optionMap.has(optionId)) {
        columnMap.get(optionId)!.rows.push(row);
      } else {
        columnMap.get("__none__")!.rows.push(row);
      }
    }

    const columns = [...columnMap.values()];
    // Move "Sans valeur" to the end
    const noValueCol = columns.pop()!;
    return [...columns, noValueCol];
  }

  // TEXT / other types: group by raw value
  const columnMap = new Map<string, BoardColumn>();

  for (const row of rows) {
    const cell = row.cells[property.id] as { value?: unknown } | undefined;
    const rawValue =
      cell?.value !== undefined && cell.value !== null && cell.value !== ""
        ? String(cell.value)
        : null;

    if (rawValue) {
      if (!columnMap.has(rawValue)) {
        columnMap.set(rawValue, { key: rawValue, label: rawValue, rows: [] });
      }
      columnMap.get(rawValue)!.rows.push(row);
    } else {
      if (!columnMap.has("__none__")) {
        columnMap.set("__none__", {
          key: "__none__",
          label: "Sans valeur",
          rows: [],
        });
      }
      columnMap.get("__none__")!.rows.push(row);
    }
  }

  const columns = [...columnMap.values()];
  const noValueIdx = columns.findIndex((c) => c.key === "__none__");
  if (noValueIdx !== -1) {
    const [noValueCol] = columns.splice(noValueIdx, 1);
    columns.push(noValueCol);
  }
  return columns;
}

function BoardCard({ row }: { row: DatabaseRow }) {
  const title = row.page.title || "Sans titre";
  const icon = row.page.icon;

  return (
    <div className="rounded-md border bg-background p-2.5 shadow-sm hover:shadow-md transition-shadow cursor-default">
      <span className="flex items-center gap-1.5 text-sm font-medium truncate">
        {icon && <span className="text-base leading-none">{icon}</span>}
        {title}
      </span>
    </div>
  );
}

function BoardColumn({
  column,
  groupByProperty,
}: {
  column: BoardColumn;
  groupByProperty?: DatabaseProperty;
}) {
  return (
    <Paper>
      <div className="flex flex-col gap-2 min-w-[220px] max-w-[280px] flex-shrink-0">
        {/* Column header */}
        <div className="flex items-center gap-2 px-1">
          {column.color && (
            <span
              className="inline-block size-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: column.color }}
            />
          )}
          <span className="text-sm font-semibold truncate">{column.label}</span>
          <span className="ml-auto text-xs text-muted-foreground bg-muted rounded px-1.5 py-0.5">
            {column.rows.length}
          </span>
        </div>

        {/* Cards */}
        <div className="flex flex-col gap-1.5 min-h-[60px] rounded-md bg-muted/40 p-1.5">
          {column.rows.map((row) => (
            <BoardCard key={row.id} row={row} />
          ))}
          {column.rows.length === 0 && (
            <div className="flex-1 flex items-center justify-center py-4 text-xs text-muted-foreground">
              Vide
            </div>
          )}
        </div>
        <BoardCollumnAdd column={column} groupByProperty={groupByProperty} />
      </div>
    </Paper>
  );
}

export function DatabaseBoard() {
  const { database, properties, rows, activeView, isLoading } = useDatabase();

  const groupByPropertyId = activeView?.config?.groupByPropertyId;
  const groupByProperty = properties.find((p) => p.id === groupByPropertyId);

  const columns = useMemo(
    () => buildColumns(rows, groupByProperty),
    [rows, groupByProperty],
  );

  if (isLoading && !database) {
    return <div className="p-4 text-muted-foreground">Chargement...</div>;
  }

  return (
    <div className="w-full my-4 shadow-sm">
      <DatabaseViewControls />
      <div className="border rounded-b-md bg-background">
        {!groupByProperty && (
          <div className="px-4 py-3 text-sm text-muted-foreground border-b">
            Choisissez une propriété pour grouper les lignes dans la barre
            d'outils ci-dessus.
          </div>
        )}
        <div className="flex gap-3 p-4 overflow-x-auto min-h-[200px]">
          {columns.map((column) => (
            <BoardColumn
              key={column.key}
              column={column}
              groupByProperty={groupByProperty}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export const BoardCollumnAdd = ({
  column,
  groupByProperty,
}: {
  column: BoardColumn;
  groupByProperty?: DatabaseProperty;
}) => {
  const { addRow } = useDatabase();

  const handleAddRow = async () => {
    try {
      if (!groupByProperty || column.key === "__none__") {
        await addRow();
        return;
      }

      let cellValue: CellValue;
      if (groupByProperty.type === "SELECT") {
        cellValue = { optionId: column.key };
      } else {
        cellValue = { value: column.key };
      }

      await addRow({ propertyId: groupByProperty.id, value: cellValue });
    } catch (error) {
      console.error("Error adding row:", error);
    }
  };

  return (
    <Button
      onClick={handleAddRow}
      variant="outline"
      size="sm"
      className="w-full h-8 flex items-center justify-start"
    >
      + Nouvelle page
    </Button>
  );
};

interface PaperProps {
  children: React.ReactNode;
}

export const Paper = ({ children }: PaperProps) => {
  return (
    <div className="p-4 bg-white rounded-md shadow-sm border">{children}</div>
  );
};
