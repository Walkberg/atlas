import { Injectable, Inject } from '@nestjs/common';
import { BLOCKS_REPOSITORY } from '../../domain/ports/tokens';
import type { IBlockRepository } from '../../domain/ports/i-block-repository';
import type { Block } from '../../domain/block.entity';

export interface ListBlockChildrenQuery {
  blockId: string;
}

@Injectable()
export class ListBlockChildrenUseCase {
  constructor(
    @Inject(BLOCKS_REPOSITORY) private readonly repo: IBlockRepository,
  ) {}

  async execute(query: ListBlockChildrenQuery): Promise<Block[]> {
    return this.repo.findChildren(query.blockId);
  }
}
