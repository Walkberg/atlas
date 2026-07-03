import { flushSync } from "react-dom";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { useDatabase } from "../providers/database-provider";
import { DatabaseViewControls } from "./DatabaseViewControls";
import { useBoardDnd } from "./board/useBoardDnd";
import { SortableBoardColumn } from "./board/SortableBoardColumn";
import type {
  BoardColumn,
  ColumnDropData,
  RowDragData,
} from "./board/types";
import type { CellValue, DatabaseProperty } from "../types";
import { Button } from "@/components/ui/button";

/**
 * The dragend event exposes `suspend()` so we can pause dnd-kit's DOM cleanup
 * (and drop animation) until React has committed the moved node's new location.
 * Without this, React and dnd-kit both mutate the same node during unmount and
 * we hit "Failed to execute 'removeChild' ... not a child of this node".
 *
 * Flow: suspend → flush React state synchronously → resume.
 */
interface DragEndEvent {
  canceled: boolean;
  operation: {
    source: { data?: unknown } | null;
    target: { data?: unknown; type?: unknown } | null;
  };
  suspend?: () => { resume: () => void; abort: () => void };
}

export function DatabaseBoard() {
  const { rows, properties, activeView, isLoading, database } = useDatabase();

  const groupByPropertyId = activeView?.config?.groupByPropertyId;
  const groupByProperty = properties.find((p) => p.id === groupByPropertyId);

  const { columns, handleDragEnd } = useBoardDnd(rows, groupByProperty);

  if (isLoading && !database) {
    return <div className="p-4 text-muted-foreground">Chargement...</div>;
  }

  const onDragEnd = (event: DragEndEvent) => {
    if (event.canceled) return;

    const source = event.operation.source;
    const target = event.operation.target;
    if (!source) return;

    const sourceData = source.data as RowDragData | undefined;
    if (!sourceData) return;

    // Resolve the destination column + insertion index from the drop target.
    let targetColumnKey: string | null = null;
    let targetIndex: number | null = null;

    if (target) {
      if (isSortable(target)) {
        // Dropped onto another card → sort at that card's index.
        targetColumnKey = target.group ?? sourceData.columnKey;
        targetIndex = target.index;
      } else {
        // Dropped onto a column body (empty space) → append.
        const colData = target.data as ColumnDropData | undefined;
        targetColumnKey = colData?.columnKey ?? null;
        targetIndex = null;
      }
    }

    // Suspend dnd-kit cleanup so React can commit the node's new position
    // synchronously before dnd-kit tears its drag scaffolding down.
    const controller = event.suspend?.();
    flushSync(() => {
      void handleDragEnd({
        source: sourceData,
        targetColumnKey,
        targetIndex,
        canceled: event.canceled,
      });
    });
    controller?.resume();
  };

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
        <DragDropProvider onDragEnd={onDragEnd}>
          <div className="flex gap-3 p-4 overflow-x-auto min-h-[200px]">
            {columns.map((column) => (
              <Paper key={column.key}>
                <SortableBoardColumn column={column} />
                <BoardCollumnAdd
                  column={column}
                  groupByProperty={groupByProperty}
                />
              </Paper>
            ))}
          </div>
        </DragDropProvider>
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
