export enum BlockType {
  PAGE = 'PAGE',
  TEXT = 'TEXT',
  H1 = 'H1',
  H2 = 'H2',
  H3 = 'H3',
  BULLET_LIST = 'BULLET_LIST',
  NUMBER_LIST = 'NUMBER_LIST',
  QUOTE = 'QUOTE',
  DATABASE = 'DATABASE',
}

export interface BlockProps {
  id: string;
  pageId: string;
  parentId: string | null;
  type: BlockType;
  content: string;
  position: number;
  hasChildren: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Block {
  readonly id: string;
  readonly pageId: string;
  parentId: string | null;
  type: BlockType;
  content: string;
  position: number;
  hasChildren: boolean;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: BlockProps) {
    this.id = props.id;
    this.pageId = props.pageId;
    this.parentId = props.parentId;
    this.type = props.type;
    this.content = props.content;
    this.position = props.position;
    this.hasChildren = props.hasChildren;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  updateContent(content: string) {
    this.content = content;
    this.updatedAt = new Date();
  }

  updateType(type: BlockType) {
    this.type = type;
    this.updatedAt = new Date();
  }

  moveTo(position: number) {
    this.position = position;
    this.updatedAt = new Date();
  }
}
