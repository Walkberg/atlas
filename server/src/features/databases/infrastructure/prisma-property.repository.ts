import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import type { IPropertyRepository } from '../domain/ports/i-property.repository';
import {
  DatabaseProperty,
  PropertyType,
} from '../domain/database-property.entity';
import { DatabaseView, ViewType } from '../domain/database-view.entity';
import type {
  DatabaseProperty as PrismaProperty,
  DatabaseView as PrismaView,
} from '@prisma/client';

@Injectable()
export class PrismaPropertyRepository implements IPropertyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByDatabaseId(databaseId: string): Promise<DatabaseProperty[]> {
    const records = await this.prisma.databaseProperty.findMany({
      where: { databaseId },
      orderBy: { position: 'asc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findById(id: string): Promise<DatabaseProperty | null> {
    const record = await this.prisma.databaseProperty.findUnique({
      where: { id },
    });
    return record ? this.toDomain(record) : null;
  }

  async getMaxPosition(databaseId: string): Promise<number> {
    const last = await this.prisma.databaseProperty.findFirst({
      where: { databaseId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    return last?.position ?? 0;
  }

  async save(entity: DatabaseProperty): Promise<void> {
    await this.prisma.databaseProperty.create({
      data: {
        id: entity.id,
        databaseId: entity.databaseId,
        name: entity.name,
        type: entity.type,
        position: entity.position,
        config: JSON.stringify(entity.config),
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async update(entity: DatabaseProperty): Promise<void> {
    await this.prisma.databaseProperty.update({
      where: { id: entity.id },
      data: {
        name: entity.name,
        type: entity.type,
        config: JSON.stringify(entity.config),
        updatedAt: entity.updatedAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.databaseProperty.delete({ where: { id } });
  }

  async saveView(view: DatabaseView): Promise<void> {
    await this.prisma.databaseView.create({
      data: {
        id: view.id,
        databaseId: view.databaseId,
        name: view.name,
        type: view.type,
        filters: JSON.stringify(view.filters),
        sorts: JSON.stringify(view.sorts),
        visibleProperties: JSON.stringify(view.visibleProperties),
        config: JSON.stringify(view.config),
        createdAt: view.createdAt,
        updatedAt: view.updatedAt,
      },
    });
  }

  async findViewById(id: string): Promise<DatabaseView | null> {
    const record = await this.prisma.databaseView.findUnique({
      where: { id },
    });
    return record ? this.viewToDomain(record) : null;
  }

  async findViewsByDatabaseId(databaseId: string): Promise<DatabaseView[]> {
    const records = await this.prisma.databaseView.findMany({
      where: { databaseId },
      orderBy: { createdAt: 'asc' },
    });
    return records.map((r) => this.viewToDomain(r));
  }

  async updateView(view: DatabaseView): Promise<void> {
    await this.prisma.databaseView.update({
      where: { id: view.id },
      data: {
        name: view.name,
        type: view.type,
        filters: JSON.stringify(view.filters),
        sorts: JSON.stringify(view.sorts),
        visibleProperties: JSON.stringify(view.visibleProperties),
        config: JSON.stringify(view.config),
        updatedAt: view.updatedAt,
      },
    });
  }

  private toDomain(record: PrismaProperty): DatabaseProperty {
    let config = {};
    try {
      config = JSON.parse(record.config);
    } catch {
      config = {};
    }
    return new DatabaseProperty({
      id: record.id,
      databaseId: record.databaseId,
      name: record.name,
      type: record.type as PropertyType,
      position: record.position,
      config,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  private viewToDomain(record: PrismaView): DatabaseView {
    let filters: unknown[] = [];
    let sorts: unknown[] = [];
    let visibleProperties: string[] = [];
    let config: Record<string, unknown> = {};
    try {
      filters = JSON.parse(record.filters);
      sorts = JSON.parse(record.sorts);
      visibleProperties = JSON.parse(record.visibleProperties);
      config = JSON.parse(record.config);
    } catch {
      // keep defaults
    }
    return new DatabaseView({
      id: record.id,
      databaseId: record.databaseId,
      name: record.name,
      type: record.type as ViewType,
      filters,
      sorts,
      visibleProperties,
      config,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
