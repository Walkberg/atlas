import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import type { IDatabaseRepository } from '../domain/ports/i-database.repository';
import { Database } from '../domain/database.entity';
import type { Database as PrismaDatabase } from '@prisma/client';

@Injectable()
export class PrismaDatabaseRepository implements IDatabaseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Database | null> {
    const record = await this.prisma.database.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findAll(filter: { userId: string }): Promise<Database[]> {
    const records = await this.prisma.database.findMany({
      where: { userId: filter.userId },
      orderBy: { updatedAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async save(entity: Database): Promise<void> {
    await this.prisma.database.create({
      data: {
        id: entity.id,
        userId: entity.userId,
        title: entity.title,
        icon: entity.icon,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async update(entity: Database): Promise<void> {
    await this.prisma.database.update({
      where: { id: entity.id },
      data: {
        title: entity.title,
        icon: entity.icon,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.database.delete({ where: { id } });
  }

  private toDomain(record: PrismaDatabase): Database {
    return new Database({
      id: record.id,
      userId: record.userId,
      title: record.title,
      icon: record.icon,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
