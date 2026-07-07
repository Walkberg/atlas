import type {
  Block,
  BlockCursorPage,
  CreateBlockDto,
  UpdateBlockDto,
} from "../types";

export interface MoveBlockDto {
  beforeId?: string | null;
  afterId?: string | null;
}

export interface BlocksApi {
  listPageBlocks(
    pageId: string,
    cursor?: string,
    limit?: number,
  ): Promise<BlockCursorPage>;
  listChildren(blockId: string): Promise<Block[]>;
  create(data: CreateBlockDto): Promise<Block>;
  update(id: string, data: UpdateBlockDto): Promise<Block>;
  move(id: string, data: MoveBlockDto): Promise<Block>;
  delete(id: string): Promise<void>;
}
