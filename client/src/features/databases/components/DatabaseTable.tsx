import { flushSync } from "react-dom";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { DatabaseTableHeader } from "./DatabaseTableHeader";
import { SortableTableRow } from "./table/SortableTableRow";
import { DatabaseViewControls } from "./DatabaseViewControls";
import { useTableDnd } from "./table/useTableDnd";
import { useDatabase } from "../providers/database-provider";
import type { RowDragData } from "./table/types";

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

const TABLE_GROUP = "table";

export function DatabaseTable() {
  const {
    database,
    properties,
    rows,
    addRow,
    isLoading,
    nextCursor,
    loadMoreRows,
    activeView,
  } = useDatabase();

  const { handleDragEnd } = useTableDnd(rows);

  // Manual reordering is only meaningful when the displayed order is driven by
  // `position` (i.e. no client-side sort). Otherwise dragging would fight the
  // active sort and the persisted position would be silently overridden.
  const sortsActive = (activeView?.sorts ?? []).length > 0;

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

    let targetIndex: number | null = null;
    if (target && isSortable(target)) {
      targetIndex = target.index;
    }

    const controller = event.suspend?.();
    flushSync(() => {
      void handleDragEnd({
        source: sourceData,
        targetIndex,
        canceled: event.canceled,
      });
    });
    controller?.resume();
  };

  return (
    <div className="w-full my-4 shadow-sm">
      <DatabaseViewControls />
      <div className="border overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <DatabaseTableHeader showHandleColumn={!sortsActive} />
          <DragDropProvider onDragEnd={onDragEnd}>
            <tbody>
              {rows.map((row, index) => (
                <SortableTableRow
                  key={row.id}
                  row={row}
                  index={index}
                  group={TABLE_GROUP}
                  properties={properties}
                  disabled={sortsActive}
                />
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={Math.max(properties.length + 1, 2)}
                    className="px-3 py-8 text-center text-sm text-muted-foreground"
                  >
                    Aucune ligne ne correspond a la vue.
                  </td>
                </tr>
              )}
            </tbody>
          </DragDropProvider>
        </table>
      </div>
      {sortsActive && (
        <div className="px-3 py-1.5 text-xs text-muted-foreground border-x">
          Le réordonnancement manuel est désactivé tant qu'un tri est actif.
        </div>
      )}
      <div className="p-2 border-x border-b rounded-b-md flex justify-between items-center bg-muted/10">
        <button
          onClick={addRow}
          className="text-sm font-medium text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-muted transition"
        >
          + Nouvelle ligne
        </button>
        {nextCursor && (
          <button
            onClick={loadMoreRows}
            disabled={isLoading}
            className="text-sm font-medium text-blue-600 hover:text-blue-800 px-2 py-1"
          >
            {isLoading ? "Chargement..." : "Charger plus"}
          </button>
        )}
      </div>
    </div>
  );
}
