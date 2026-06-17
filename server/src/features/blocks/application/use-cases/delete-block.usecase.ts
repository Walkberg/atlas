import { Injectable, Inject } from '@nestjs/common';
import { BLOCKS_REPOSITORY } from '../../domain/ports/tokens';
import type { IBlockRepository } from '../../domain/ports/i-block-repository';
import { BlockNotFoundError } from '../../domain/errors/block.errors';

export interface DeleteBlockCommand {
  blockId: string;
}

@Injectable()
export class DeleteBlockUseCase {
  constructor(
    @Inject(BLOCKS_REPOSITORY) private readonly repo: IBlockRepository,
  ) {}

  async execute(command: DeleteBlockCommand): Promise<void> {
    const block = await this.repo.findById(command.blockId);
    if (!block) throw new BlockNotFoundError(command.blockId);
    await this.repo.delete(command.blockId);
  }
}
