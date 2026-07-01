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
  afterBlockId?: string;
}

@Injectable()
export class CreateBlockUseCase {
  constructor(
    @Inject(BLOCKS_REPOSITORY) private readonly repo: IBlockRepository,
  ) {}

  async execute(command: CreateBlockCommand): Promise<Block> {
    let position: number;

    if (command.afterBlockId) {
      const afterBlock = await this.repo.findById(command.afterBlockId);
      if (afterBlock) {
        const nextSibling = await this.repo.findSiblingAfter(
          command.pageId,
          afterBlock.parentId,
          afterBlock.position,
        );
        const nextPosition =
          nextSibling?.position ?? afterBlock.position + 1000;
        position = (afterBlock.position + nextPosition) / 2;
      } else {
        position =
          (await this.repo.getLastPositionForParent(
            command.pageId,
            command.parentId ?? null,
          )) + 1;
      }
    } else {
      position =
        (await this.repo.getLastPositionForParent(
          command.pageId,
          command.parentId ?? null,
        )) + 1;
    }

    const now = new Date();
    const entity = new Block({
      id: randomUUID(),
      pageId: command.pageId,
      parentId: command.parentId ?? null,
      type: command.type,
      content: command.content ?? '',
      position,
      hasChildren: false,
      createdAt: now,
      updatedAt: now,
    });

    await this.repo.save(entity);

    // Mark parent as having children
    if (command.parentId) {
      await this.repo.updateHasChildren(command.parentId, true);
    }

    return entity;
  }
}
