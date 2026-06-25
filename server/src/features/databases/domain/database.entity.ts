export interface DatabaseProps {
  id: string;
  userId: string;
  title: string;
  icon: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Database {
  readonly id: string;
  readonly userId: string;
  title: string;
  icon: string | null;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: DatabaseProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.title = props.title;
    this.icon = props.icon;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  rename(title: string): void {
    this.title = title;
    this.updatedAt = new Date();
  }

  updateIcon(icon: string | null): void {
    this.icon = icon;
    this.updatedAt = new Date();
  }
}
