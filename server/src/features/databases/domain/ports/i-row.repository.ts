import type { DatabaseRow } from '../database-row.entity';
import type { DatabaseCell, CellValue } from '../database-cell.entity';

export interface RowPageInfo {
  id: string;
  title: string;
  icon: string | null;
}

export interface RowWithCells {
  row: DatabaseRow;
  cells: DatabaseCell[];
  page: RowPageInfo;
}

export interface RowCursorPage {
  items: RowWithCells[];
  nextCursor: string | null;
}

export interface IRowRepository {
  findByDatabaseId(
    databaseId: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<RowCursorPage>;
  findById(id: string): Promise<DatabaseRow | null>;
  getMaxPosition(databaseId: string): Promise<number>;
  save(row: DatabaseRow): Promise<void>;
  delete(id: string): Promise<void>;
  updatePosition(id: string, position: number): Promise<void>;
  // Cells
  saveCell(cell: DatabaseCell): Promise<void>;
  upsertCell(
    rowId: string,
    propertyId: string,
    value: CellValue,
  ): Promise<void>;
  deleteCellsByPropertyId(propertyId: string): Promise<void>;
  nullifySelectOptionInCells(
    propertyId: string,
    optionId: string,
  ): Promise<void>;
}
