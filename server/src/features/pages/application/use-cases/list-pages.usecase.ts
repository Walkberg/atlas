import { Injectable, Inject } from '@nestjs/common';
import { PAGES_REPOSITORY } from '../../domain/ports/tokens';
import type { IPageRepository } from '../../domain/ports/i-page-repository';
import type { Page } from '../../domain/page.entity';

export interface ListPagesQuery {
  userId: string;
}

@Injectable()
export class ListPagesUseCase {
  constructor(
    @Inject(PAGES_REPOSITORY) private readonly repo: IPageRepository,
  ) {}

  async execute(query: ListPagesQuery): Promise<Page[]> {
    return this.repo.findAll({ userId: query.userId });
  }
}
