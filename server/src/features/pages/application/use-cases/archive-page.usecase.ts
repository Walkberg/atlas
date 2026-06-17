import { Injectable, Inject } from '@nestjs/common';
import { PAGES_REPOSITORY } from '../../domain/ports/tokens';
import type { IPageRepository } from '../../domain/ports/i-page-repository';
import { PageNotFoundError } from '../../domain/errors/page.errors';

export interface ArchivePageCommand {
  pageId: string;
  userId: string;
}

@Injectable()
export class ArchivePageUseCase {
  constructor(
    @Inject(PAGES_REPOSITORY) private readonly repo: IPageRepository,
  ) {}

  async execute(command: ArchivePageCommand): Promise<void> {
    const page = await this.repo.findById(command.pageId);
    if (!page) throw new PageNotFoundError(command.pageId);

    page.archive();
    await this.repo.update(page);
  }
}
