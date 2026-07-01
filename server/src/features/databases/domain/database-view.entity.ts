export enum ViewType {
  TABLE = 'TABLE',
  BOARD = 'BOARD',
  CALENDAR = 'CALENDAR',
  GALLERY = 'GALLERY',
}

export interface DatabaseViewProps {
  id: string;
  databaseId: string;
  name: string;
  type: ViewType;
  filters: unknown[];
  sorts: unknown[];
  visibleProperties: string[];
  config: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseView {
  readonly id: string;
  readonly databaseId: string;
  name: string;
  type: ViewType;
  filters: unknown[];
  sorts: unknown[];
  visibleProperties: string[];
  config: Record<string, unknown>;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: DatabaseViewProps) {
    this.id = props.id;
    this.databaseId = props.databaseId;
    this.name = props.name;
    this.type = props.type;
    this.filters = props.filters;
    this.sorts = props.sorts;
    this.visibleProperties = props.visibleProperties;
    this.config = props.config;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
