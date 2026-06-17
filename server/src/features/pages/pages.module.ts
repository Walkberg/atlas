import { Module } from '@nestjs/common';
import { PagesController } from './pages.controller';
import { PAGES_REPOSITORY } from './domain/ports/tokens';
import { PrismaPageRepository } from './infrastructure/prisma-page.repository';
import { CreatePageUseCase } from './application/use-cases/create-page.usecase';
import { ListPagesUseCase } from './application/use-cases/list-pages.usecase';
import { ArchivePageUseCase } from './application/use-cases/archive-page.usecase';

@Module({
  controllers: [PagesController],
  providers: [
    { provide: PAGES_REPOSITORY, useClass: PrismaPageRepository },
    CreatePageUseCase,
    ListPagesUseCase,
    ArchivePageUseCase,
  ],
  exports: [ListPagesUseCase],
})
export class PagesModule {}
