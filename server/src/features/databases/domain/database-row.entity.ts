export interface DatabaseRowProps {
  id: string;
  databaseId: string;
  pageId: string;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseRow {
  readonly id: string;
  readonly databaseId: string;
  readonly pageId: string;
  position: number;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: DatabaseRowProps) {
    this.id = props.id;
    this.databaseId = props.databaseId;
    this.pageId = props.pageId;
    this.position = props.position;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
