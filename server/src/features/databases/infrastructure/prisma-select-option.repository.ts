import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import type { ISelectOptionRepository } from '../domain/ports/i-select-option.repository';
import { SelectOption } from '../domain/select-option.entity';
import type { SelectOption as PrismaSelectOption } from '@prisma/client';

@Injectable()
export class PrismaSelectOptionRepository implements ISelectOptionRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(record: PrismaSelectOption): SelectOption {
    return new SelectOption({
      id: record.id,
      propertyId: record.propertyId,
      label: record.label,
      color: record.color,
      position: record.position,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async findByPropertyId(propertyId: string): Promise<SelectOption[]> {
    const records = await this.prisma.selectOption.findMany({
      where: { propertyId },
      orderBy: { position: 'asc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findByPropertyIds(propertyIds: string[]): Promise<SelectOption[]> {
    if (propertyIds.length === 0) return [];
    const records = await this.prisma.selectOption.findMany({
      where: { propertyId: { in: propertyIds } },
      orderBy: { position: 'asc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findById(id: string): Promise<SelectOption | null> {
    const record = await this.prisma.selectOption.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async getMaxPosition(propertyId: string): Promise<number> {
    const last = await this.prisma.selectOption.findFirst({
      where: { propertyId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    return last?.position ?? 0;
  }

  async save(entity: SelectOption): Promise<void> {
    await this.prisma.selectOption.create({
      data: {
        id: entity.id,
        propertyId: entity.propertyId,
        label: entity.label,
        color: entity.color,
        position: entity.position,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async update(entity: SelectOption): Promise<void> {
    await this.prisma.selectOption.update({
      where: { id: entity.id },
      data: {
        label: entity.label,
        color: entity.color,
        position: entity.position,
        updatedAt: entity.updatedAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.selectOption.delete({ where: { id } });
  }
}
