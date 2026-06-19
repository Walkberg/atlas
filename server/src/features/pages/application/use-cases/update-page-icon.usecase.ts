import { Injectable, Inject } from '@nestjs/common';
import { PAGES_REPOSITORY } from '../../domain/ports/tokens';
import type { IPageRepository } from '../../domain/ports/i-page-repository';
import { PageNotFoundError } from '../../domain/errors/page.errors';

export interface UpdatePageIconCommand {
  pageId: string;
  userId: string;
  icon: string | null;
}

@Injectable()
export class UpdatePageIconUseCase {
  constructor(
    @Inject(PAGES_REPOSITORY) private readonly repo: IPageRepository,
  ) {}

  async execute(command: UpdatePageIconCommand): Promise<void> {
    const page = await this.repo.findById(command.pageId);
    if (!page) throw new PageNotFoundError(command.pageId);

    page.updateIcon(command.icon);
    await this.repo.update(page);
  }
}
