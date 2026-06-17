import type {
  Block,
  BlockCursorPage,
  CreateBlockDto,
  UpdateBlockDto,
} from "../types";

export interface BlocksApi {
  listPageBlocks(
    pageId: string,
    cursor?: string,
    limit?: number,
  ): Promise<BlockCursorPage>;
  listChildren(blockId: string): Promise<Block[]>;
  create(data: CreateBlockDto): Promise<Block>;
  update(id: string, data: UpdateBlockDto): Promise<Block>;
  delete(id: string): Promise<void>;
}
