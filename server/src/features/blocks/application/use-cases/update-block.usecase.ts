import { Injectable, Inject } from '@nestjs/common';
import { BLOCKS_REPOSITORY } from '../../domain/ports/tokens';
import type { IBlockRepository } from '../../domain/ports/i-block-repository';
import { BlockNotFoundError } from '../../domain/errors/block.errors';
import type { Block, BlockType } from '../../domain/block.entity';

export interface UpdateBlockCommand {
  blockId: string;
  content?: string;
  type?: BlockType;
}

@Injectable()
export class UpdateBlockUseCase {
  constructor(
    @Inject(BLOCKS_REPOSITORY) private readonly repo: IBlockRepository,
  ) {}

  async execute(command: UpdateBlockCommand): Promise<Block> {
    const block = await this.repo.findById(command.blockId);
    if (!block) throw new BlockNotFoundError(command.blockId);

    if (command.content !== undefined) {
      block.updateContent(command.content);
    }
    if (command.type !== undefined) {
      block.updateType(command.type);
    }

    await this.repo.update(block);
    return block;
  }
}
