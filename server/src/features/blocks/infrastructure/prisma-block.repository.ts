import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import type { IBlockRepository } from '../domain/ports/i-block-repository';
import type { BlockCursorPage } from '../domain/ports/i-block-repository';
import { Block, BlockType } from '../domain/block.entity';
import type {
  Block as PrismaBlock,
  BlockType as PrismaBlockType,
} from '@prisma/client';

@Injectable()
export class PrismaBlockRepository implements IBlockRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPageBlocks(
    pageId: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<BlockCursorPage> {
    const records = await this.prisma.block.findMany({
      where: { pageId, parentId: null },
      orderBy: { position: 'asc' },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
    });

    const hasMore = records.length > limit;
    const items = hasMore ? records.slice(0, limit) : records;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return { items: items.map(this.toDomain), nextCursor };
  }

  async findChildren(parentId: string): Promise<Block[]> {
    const records = await this.prisma.block.findMany({
      where: { parentId },
      orderBy: { position: 'asc' },
    });
    return records.map(this.toDomain);
  }

  async findById(id: string): Promise<Block | null> {
    const record = await this.prisma.block.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async save(entity: Block): Promise<void> {
    await this.prisma.block.create({
      data: {
        id: entity.id,
        pageId: entity.pageId,
        parentId: entity.parentId,
        type: entity.type as PrismaBlockType,
        content: entity.content,
        position: entity.position,
        hasChildren: entity.hasChildren,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async update(entity: Block): Promise<void> {
    await this.prisma.block.update({
      where: { id: entity.id },
      data: {
        type: entity.type as PrismaBlockType,
        content: entity.content,
        hasChildren: entity.hasChildren,
        position: entity.position,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.block.delete({ where: { id } });
  }

  async getLastPositionForParent(
    pageId: string,
    parentId: string | null,
  ): Promise<number> {
    const last = await this.prisma.block.findFirst({
      where: { pageId, parentId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    return last?.position ?? 0;
  }

  async findSiblingAfter(
    pageId: string,
    parentId: string | null,
    afterPosition: number,
  ): Promise<Block | null> {
    const record = await this.prisma.block.findFirst({
      where: { pageId, parentId, position: { gt: afterPosition } },
      orderBy: { position: 'asc' },
    });
    return record ? this.toDomain(record) : null;
  }

  async updateHasChildren(id: string, hasChildren: boolean): Promise<void> {
    await this.prisma.block.update({
      where: { id },
      data: { hasChildren, updatedAt: new Date() },
    });
  }

  async countChildren(parentId: string): Promise<number> {
    return this.prisma.block.count({ where: { parentId } });
  }

  private toDomain(record: PrismaBlock): Block {
    return new Block({
      id: record.id,
      pageId: record.pageId,
      parentId: record.parentId,
      type: record.type as unknown as BlockType,
      content: record.content,
      position: record.position,
      hasChildren: record.hasChildren,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
