import type { Page } from '../../domain/page.entity';

export class PageResponseDto {
  id: string;
  userId: string;
  parentId: string | null;
  title: string;
  icon: string | null;
  cover: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;

  static from(page: Page): PageResponseDto {
    const dto = new PageResponseDto();
    dto.id = page.id;
    dto.userId = page.userId;
    dto.parentId = page.parentId;
    dto.title = page.title;
    dto.icon = page.icon;
    dto.cover = page.cover;
    dto.isArchived = page.isArchived;
    dto.createdAt = page.createdAt.toISOString();
    dto.updatedAt = page.updatedAt.toISOString();
    return dto;
  }
}

export class PageIdResponseDto {
  id: string;

  static from(id: string): PageIdResponseDto {
    const dto = new PageIdResponseDto();
    dto.id = id;
    return dto;
  }
}
