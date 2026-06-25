import { DatabaseTableHeader } from './DatabaseTableHeader';
import { DatabaseTableRow } from './DatabaseTableRow';
import { useDatabase } from '../providers/database-provider';

export function DatabaseTable() {
  const { database, properties, rows, addRow, isLoading, nextCursor, loadMoreRows } = useDatabase();

  if (isLoading && !database) {
    return <div className="p-4 text-muted-foreground">Chargement...</div>;
  }

  return (
    <div className="w-full my-4 border rounded-md overflow-x-auto shadow-sm">
      <table className="w-full text-left border-collapse">
        <DatabaseTableHeader />
        <tbody>
          {rows.map((row) => (
            <DatabaseTableRow key={row.id} row={row} properties={properties} />
          ))}
        </tbody>
      </table>
      <div className="p-2 border-t flex justify-between items-center bg-muted/10">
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
            {isLoading ? 'Chargement...' : 'Charger plus'}
          </button>
        )}
      </div>
    </div>
  );
}
