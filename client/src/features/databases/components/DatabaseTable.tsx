import { DatabaseTableHeader } from "./DatabaseTableHeader";
import { DatabaseTableRow } from "./DatabaseTableRow";
import { DatabaseViewControls } from "./DatabaseViewControls";
import { useDatabase } from "../providers/database-provider";

export function DatabaseTable() {
  const {
    database,
    properties,
    rows,
    addRow,
    isLoading,
    nextCursor,
    loadMoreRows,
  } = useDatabase();

  if (isLoading && !database) {
    return <div className="p-4 text-muted-foreground">Chargement...</div>;
  }

  return (
    <div className="w-full my-4 shadow-sm">
      <DatabaseViewControls />
      <div className="border overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <DatabaseTableHeader />
          <tbody>
            {rows.map((row) => (
              <DatabaseTableRow
                key={row.id}
                row={row}
                properties={properties}
              />
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={Math.max(properties.length, 1)}
                  className="px-3 py-8 text-center text-sm text-muted-foreground"
                >
                  Aucune ligne ne correspond a la vue.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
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
