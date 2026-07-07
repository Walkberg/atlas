import { Module } from '@nestjs/common';
import { BlocksController } from './blocks.controller';
import { BLOCKS_REPOSITORY } from './domain/ports/tokens';
import { PrismaBlockRepository } from './infrastructure/prisma-block.repository';
import { CreateBlockUseCase } from './application/use-cases/create-block.usecase';
import { ListPageBlocksUseCase } from './application/use-cases/list-page-blocks.usecase';
import { ListBlockChildrenUseCase } from './application/use-cases/list-block-children.usecase';
import { UpdateBlockUseCase } from './application/use-cases/update-block.usecase';
import { DeleteBlockUseCase } from './application/use-cases/delete-block.usecase';
import { MoveBlockUseCase } from './application/use-cases/move-block.usecase';

@Module({
  controllers: [BlocksController],
  providers: [
    { provide: BLOCKS_REPOSITORY, useClass: PrismaBlockRepository },
    CreateBlockUseCase,
    ListPageBlocksUseCase,
    ListBlockChildrenUseCase,
    UpdateBlockUseCase,
    DeleteBlockUseCase,
    MoveBlockUseCase,
  ],
})
export class BlocksModule {}
