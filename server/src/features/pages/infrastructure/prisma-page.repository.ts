import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import type { IPageRepository } from '../domain/ports/i-page-repository';
import { Page } from '../domain/page.entity';
import type { Page as PrismaPage } from '@prisma/client';

@Injectable()
export class PrismaPageRepository implements IPageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filter: { userId: string }): Promise<Page[]> {
    const records = await this.prisma.page.findMany({
      where: { userId: filter.userId, isArchived: false },
      orderBy: { updatedAt: 'desc' },
    });
    return records.map(this.toDomain);
  }

  async findById(id: string): Promise<Page | null> {
    const record = await this.prisma.page.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async save(entity: Page): Promise<void> {
    await this.prisma.page.create({
      data: {
        id: entity.id,
        userId: entity.userId,
        parentId: entity.parentId,
        title: entity.title,
        icon: entity.icon,
        cover: entity.cover,
        isArchived: entity.isArchived,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async update(entity: Page): Promise<void> {
    await this.prisma.page.update({
      where: { id: entity.id },
      data: {
        title: entity.title,
        icon: entity.icon,
        cover: entity.cover,
        isArchived: entity.isArchived,
        updatedAt: entity.updatedAt,
      },
    });
  }

  private toDomain(record: PrismaPage): Page {
    return new Page({
      id: record.id,
      userId: record.userId,
      parentId: record.parentId,
      title: record.title,
      icon: record.icon,
      cover: record.cover,
      isArchived: record.isArchived,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
