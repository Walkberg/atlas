import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PAGES_REPOSITORY } from '../../domain/ports/tokens';
import type { IPageRepository } from '../../domain/ports/i-page-repository';
import { Page } from '../../domain/page.entity';

export interface CreatePageCommand {
  userId: string;
  parentId?: string;
  title: string;
}

@Injectable()
export class CreatePageUseCase {
  constructor(
    @Inject(PAGES_REPOSITORY) private readonly repo: IPageRepository,
  ) {}

  async execute(command: CreatePageCommand): Promise<Page> {
    const now = new Date();
    const entity = new Page({
      id: randomUUID(),
      userId: command.userId,
      parentId: command.parentId ?? null,
      title: command.title,
      icon: null,
      cover: null,
      isArchived: false,
      createdAt: now,
      updatedAt: now,
    });
    await this.repo.save(entity);
    return entity;
  }
}
