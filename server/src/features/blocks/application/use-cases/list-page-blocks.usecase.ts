import { Injectable, Inject } from '@nestjs/common';
import { BLOCKS_REPOSITORY } from '../../domain/ports/tokens';
import type { IBlockRepository } from '../../domain/ports/i-block-repository';
import type { BlockCursorPage } from '../../domain/ports/i-block-repository';

export interface ListPageBlocksQuery {
  pageId: string;
  cursor?: string;
  limit?: number;
}

@Injectable()
export class ListPageBlocksUseCase {
  constructor(
    @Inject(BLOCKS_REPOSITORY) private readonly repo: IBlockRepository,
  ) {}

  async execute(query: ListPageBlocksQuery): Promise<BlockCursorPage> {
    return this.repo.findPageBlocks(
      query.pageId,
      query.cursor,
      query.limit ?? 50,
    );
  }
}
