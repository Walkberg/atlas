import type {
  DatabaseProperty,
  PropertyType,
  PropertyConfig,
  DatabaseRow,
  DatabaseDetail,
  CellValue,
  DatabaseFilter,
  DatabaseSort,
  Database,
  DatabaseView,
  SelectOption,
} from "../types";

export interface DatabasesApi {
  list(): Promise<Database[]>;
  create(data: { title?: string }): Promise<{ id: string }>;
  getById(
    id: string,
    opts?: { cursor?: string; limit?: number },
  ): Promise<DatabaseDetail>;
  updateDatabase(
    id: string,
    data: { title?: string; icon?: string | null },
  ): Promise<void>;
  deleteDatabase(id: string): Promise<void>;
  updateView(
    viewId: string,
    data: {
      name?: string;
      type?: DatabaseView["type"];
      filters?: DatabaseFilter[];
      sorts?: DatabaseSort[];
      visibleProperties?: string[];
      config?: { groupByPropertyId?: string };
    },
  ): Promise<void>;

  addProperty(
    databaseId: string,
    data: { name: string; type: PropertyType; config?: PropertyConfig },
  ): Promise<DatabaseProperty>;
  updateProperty(
    propertyId: string,
    data: { name?: string; type?: PropertyType; config?: PropertyConfig },
  ): Promise<DatabaseProperty>;
  deleteProperty(propertyId: string): Promise<void>;

  createRow(databaseId: string): Promise<{ rowId: string; pageId: string }>;
  listRows(
    databaseId: string,
    opts?: { cursor?: string; limit?: number },
  ): Promise<{ items: DatabaseRow[]; nextCursor: string | null }>;
  deleteRow(rowId: string): Promise<void>;

  updateCell(
    rowId: string,
    propertyId: string,
    value: CellValue,
  ): Promise<void>;

  updateRowPosition(rowId: string, position: number): Promise<void>;

  addSelectOption(
    propertyId: string,
    data: { label: string; color?: string },
  ): Promise<SelectOption>;
  updateSelectOption(
    optionId: string,
    data: { label?: string; color?: string },
  ): Promise<SelectOption>;
  deleteSelectOption(optionId: string): Promise<void>;
}
