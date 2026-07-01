export type PropertyType =
  | "TITLE"
  | "TEXT"
  | "NUMBER"
  | "SELECT"
  | "MULTI_SELECT"
  | "DATE"
  | "CHECKBOX"
  | "URL"
  | "EMAIL"
  | "PHONE";

export interface SelectOption {
  id: string;
  propertyId: string;
  label: string;
  color: string;
  position: number;
}

export interface PropertyConfig {
  format?: string;
  currency?: string;
}

export interface DatabaseProperty {
  id: string;
  databaseId: string;
  name: string;
  type: PropertyType;
  position: number;
  config: PropertyConfig;
  selectOptions: SelectOption[];
  createdAt: string;
  updatedAt: string;
}

export type CellValue = Record<string, unknown>;

export interface DatabaseCell {
  propertyId: string;
  value: CellValue;
}

export interface DatabaseRowPage {
  id: string;
  title: string;
  icon: string | null;
}

export interface DatabaseRow {
  id: string;
  pageId: string;
  position: number;
  page: DatabaseRowPage;
  cells: Record<string, CellValue>; // propertyId → value
}

export type DatabaseFilterOperator =
  | "equals"
  | "notEquals"
  | "contains"
  | "isEmpty"
  | "isNotEmpty"
  | "isAnyOf";

export interface DatabaseFilter {
  id: string;
  propertyId: string;
  operator: DatabaseFilterOperator;
  value: string | number | boolean | string[] | null;
}

export type DatabaseSortDirection = "asc" | "desc";

export interface DatabaseSort {
  id: string;
  propertyId: string;
  direction: DatabaseSortDirection;
}

export interface DatabaseView {
  id: string;
  databaseId: string;
  name: string;
  type: "TABLE" | "BOARD" | "CALENDAR" | "GALLERY";
  filters: DatabaseFilter[];
  sorts: DatabaseSort[];
  visibleProperties: string[];
  config: { groupByPropertyId?: string };
}

export interface Database {
  id: string;
  title: string;
  icon: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseDetail {
  database: Database;
  properties: DatabaseProperty[];
  views: DatabaseView[];
  rows: { items: DatabaseRow[]; nextCursor: string | null };
}
