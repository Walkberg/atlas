import { Injectable, Inject } from '@nestjs/common';
import { BLOCKS_REPOSITORY } from '../../domain/ports/tokens';
import type { IBlockRepository } from '../../domain/ports/i-block-repository';
import { BlockNotFoundError } from '../../domain/errors/block.errors';
import type { Block } from '../../domain/block.entity';

export interface MoveBlockCommand {
  blockId: string;
  beforeId?: string | null;
  afterId?: string | null;
}

/**
 * Repositions a block among its siblings using fractional indexing, so that
 * `beforeId` ends up immediately before the moved block and `afterId`
 * immediately after. Both neighbors are optional — omitting them moves the
 * block to the start (`beforeId` only) or the end of its sibling list.
 */
@Injectable()
export class MoveBlockUseCase {
  constructor(
    @Inject(BLOCKS_REPOSITORY) private readonly repo: IBlockRepository,
  ) {}

  async execute(command: MoveBlockCommand): Promise<Block> {
    const block = await this.repo.findById(command.blockId);
    if (!block) throw new BlockNotFoundError(command.blockId);

    const before =
      command.beforeId != null
        ? await this.repo.findById(command.beforeId)
        : null;
    const after =
      command.afterId != null
        ? await this.repo.findById(command.afterId)
        : null;

    const position = await this.computePosition(before, after, block);
    block.moveTo(position);
    await this.repo.update(block);
    return block;
  }

  private async computePosition(
    before: Block | null,
    after: Block | null,
    moved: Block,
  ): Promise<number> {
    // Both neighbors: interpolate between them (same scheme as CreateBlockUseCase).
    if (before && after) {
      return (before.position + after.position) / 2;
    }
    // Only a predecessor: place just after it.
    if (before) {
      return before.position + 1;
    }
    // Only a successor: place just before it.
    if (after) {
      return after.position - 1;
    }
    // No neighbors: append to the end of the parent's siblings.
    // moved.pageId/parentId are used so we target the right sibling group.
    const lastPosition = await this.repo.getLastPositionForParent(
      moved.pageId,
      moved.parentId,
    );
    return lastPosition + 1;
  }
}
