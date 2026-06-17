import type { Block } from '../../domain/block.entity';

export class BlockResponseDto {
  id: string;
  pageId: string;
  parentId: string | null;
  type: string;
  content: string;
  position: number;
  hasChildren: boolean;
  createdAt: string;
  updatedAt: string;

  static from(block: Block): BlockResponseDto {
    const dto = new BlockResponseDto();
    dto.id = block.id;
    dto.pageId = block.pageId;
    dto.parentId = block.parentId;
    dto.type = block.type;
    dto.content = block.content;
    dto.position = block.position;
    dto.hasChildren = block.hasChildren;
    dto.createdAt = block.createdAt.toISOString();
    dto.updatedAt = block.updatedAt.toISOString();
    return dto;
  }
}

export class BlockCursorListResponseDto {
  items: BlockResponseDto[];
  nextCursor: string | null;

  static from(
    items: BlockResponseDto[],
    nextCursor: string | null,
  ): BlockCursorListResponseDto {
    const dto = new BlockCursorListResponseDto();
    dto.items = items;
    dto.nextCursor = nextCursor;
    return dto;
  }
}

export class BlockListResponseDto {
  items: BlockResponseDto[];

  static from(items: BlockResponseDto[]): BlockListResponseDto {
    const dto = new BlockListResponseDto();
    dto.items = items;
    return dto;
  }
}
