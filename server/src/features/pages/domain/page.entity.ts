export interface PageProps {
  id: string;
  userId: string;
  parentId: string | null;
  title: string;
  icon: string | null;
  cover: string | null;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Page {
  readonly id: string;
  readonly userId: string;
  readonly parentId: string | null;
  title: string;
  icon: string | null;
  cover: string | null;
  isArchived: boolean;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: PageProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.parentId = props.parentId;
    this.title = props.title;
    this.icon = props.icon;
    this.cover = props.cover;
    this.isArchived = props.isArchived;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  archive() {
    this.isArchived = true;
    this.updatedAt = new Date();
  }

  updateTitle(title: string) {
    this.title = title;
    this.updatedAt = new Date();
  }

  updateIcon(icon: string | null) {
    this.icon = icon;
    this.updatedAt = new Date();
  }
}
