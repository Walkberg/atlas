import type { Block } from '../block.entity';

export interface BlockCursorPage {
  items: Block[];
  nextCursor: string | null;
}

export interface IBlockRepository {
  findPageBlocks(
    pageId: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<BlockCursorPage>;
  findChildren(parentId: string): Promise<Block[]>;
  findById(id: string): Promise<Block | null>;
  save(entity: Block): Promise<void>;
  update(entity: Block): Promise<void>;
  delete(id: string): Promise<void>;
  getLastPositionForParent(
    pageId: string,
    parentId: string | null,
  ): Promise<number>;
  findSiblingAfter(
    pageId: string,
    parentId: string | null,
    afterPosition: number,
  ): Promise<Block | null>;
  updateHasChildren(id: string, hasChildren: boolean): Promise<void>;
  countChildren(parentId: string): Promise<number>;
}
