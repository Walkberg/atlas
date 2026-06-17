import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { BLOCKS_REPOSITORY } from '../../domain/ports/tokens';
import type { IBlockRepository } from '../../domain/ports/i-block-repository';
import { Block, BlockType } from '../../domain/block.entity';

export interface CreateBlockCommand {
  pageId: string;
  parentId?: string | null;
  type: BlockType;
  content?: string;
}

@Injectable()
export class CreateBlockUseCase {
  constructor(
    @Inject(BLOCKS_REPOSITORY) private readonly repo: IBlockRepository,
  ) {}

  async execute(command: CreateBlockCommand): Promise<Block> {
    const lastPosition = await this.repo.getLastPositionForParent(
      command.pageId,
      command.parentId ?? null,
    );

    const now = new Date();
    const entity = new Block({
      id: randomUUID(),
      pageId: command.pageId,
      parentId: command.parentId ?? null,
      type: command.type,
      content: command.content ?? '',
      position: lastPosition + 1,
      hasChildren: false,
      createdAt: now,
      updatedAt: now,
    });

    await this.repo.save(entity);
    return entity;
  }
}
