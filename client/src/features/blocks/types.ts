export enum BlockType {
  PAGE = "PAGE",
  TEXT = "TEXT",
  H1 = "H1",
  H2 = "H2",
  H3 = "H3",
  BULLET_LIST = "BULLET_LIST",
  NUMBER_LIST = "NUMBER_LIST",
  QUOTE = "QUOTE",
  DATABASE = "DATABASE",
}

export interface Block {
  id: string;
  pageId: string;
  parentId: string | null;
  type: BlockType;
  content: string;
  position: number;
  hasChildren: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBlockDto {
  pageId: string;
  parentId?: string | null;
  type: BlockType;
  content?: string;
  afterBlockId?: string;
}

export interface UpdateBlockDto {
  content?: string;
  type?: BlockType;
}

export interface BlockCursorPage {
  items: Block[];
  nextCursor: string | null;
}
