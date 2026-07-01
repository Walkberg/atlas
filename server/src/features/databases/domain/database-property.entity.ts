import type { SelectOption } from './select-option.entity';

export enum PropertyType {
  TITLE = 'TITLE',
  TEXT = 'TEXT',
  NUMBER = 'NUMBER',
  SELECT = 'SELECT',
  MULTI_SELECT = 'MULTI_SELECT',
  DATE = 'DATE',
  CHECKBOX = 'CHECKBOX',
  URL = 'URL',
  EMAIL = 'EMAIL',
  PHONE = 'PHONE',
}

export interface PropertyConfig {
  format?: string;
  currency?: string;
}

export interface DatabasePropertyProps {
  id: string;
  databaseId: string;
  name: string;
  type: PropertyType;
  position: number;
  config: PropertyConfig;
  selectOptions?: SelectOption[];
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseProperty {
  readonly id: string;
  readonly databaseId: string;
  name: string;
  type: PropertyType;
  position: number;
  config: PropertyConfig;
  selectOptions: SelectOption[];
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: DatabasePropertyProps) {
    this.id = props.id;
    this.databaseId = props.databaseId;
    this.name = props.name;
    this.type = props.type;
    this.position = props.position;
    this.config = props.config;
    this.selectOptions = props.selectOptions ?? [];
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  rename(name: string): void {
    this.name = name;
    this.updatedAt = new Date();
  }

  updateType(type: PropertyType): void {
    this.type = type;
    this.updatedAt = new Date();
  }

  updateConfig(config: PropertyConfig): void {
    this.config = config;
    this.updatedAt = new Date();
  }
}
