import type { DatabaseRow, DatabaseProperty } from '../types';
import { DatabaseTableCell } from "./DatabaseTableCell";
import { useDatabase } from "../providers/database-provider";

interface Props {
  row: DatabaseRow;
  properties: DatabaseProperty[];
}

export function DatabaseTableRow({ row, properties }: Props) {
  const { updateCell } = useDatabase();

  return (
    <tr className="border-b hover:bg-muted/50 group">
      {properties.map((prop) => (
        <td
          key={prop.id}
          className="p-2 border-r last:border-r-0 min-w-[150px] max-w-[300px]"
        >
          <DatabaseTableCell
            property={prop}
            pageId={row.pageId}
            value={row.cells[prop.id] || {}}
            onChange={(value) => updateCell(row.id, prop.id, value)}
          />
        </td>
      ))}
    </tr>
  );
}
