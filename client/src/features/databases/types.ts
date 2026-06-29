export type PropertyType =
  | 'TITLE'
  | 'TEXT'
  | 'NUMBER'
  | 'SELECT'
  | 'MULTI_SELECT'
  | 'DATE'
  | 'CHECKBOX'
  | 'URL'
  | 'EMAIL'
  | 'PHONE';

export interface SelectOption {
  id: string;
  label: string;
  color: string;
}

export interface PropertyConfig {
  options?: SelectOption[];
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
  | 'equals'
  | 'notEquals'
  | 'contains'
  | 'isEmpty'
  | 'isNotEmpty';

export interface DatabaseFilter {
  id: string;
  propertyId: string;
  operator: DatabaseFilterOperator;
  value: string | number | boolean | null;
}

export type DatabaseSortDirection = 'asc' | 'desc';

export interface DatabaseSort {
  id: string;
  propertyId: string;
  direction: DatabaseSortDirection;
}

export interface DatabaseView {
  id: string;
  databaseId: string;
  name: string;
  type: 'TABLE' | 'BOARD' | 'CALENDAR' | 'GALLERY';
  filters: DatabaseFilter[];
  sorts: DatabaseSort[];
  visibleProperties: string[];
}

export interface Database {
  id: string;
  userId: string;
  title: string;
  icon: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseDetail extends Database {
  properties: DatabaseProperty[];
  views: DatabaseView[];
  rows: { items: DatabaseRow[]; nextCursor: string | null };
}
