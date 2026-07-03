import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import type { IRowRepository } from '../domain/ports/i-row.repository';
import type {
  RowWithCells,
  RowCursorPage,
} from '../domain/ports/i-row.repository';
import { DatabaseRow } from '../domain/database-row.entity';
import { DatabaseCell, type CellValue } from '../domain/database-cell.entity';

@Injectable()
export class PrismaRowRepository implements IRowRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByDatabaseId(
    databaseId: string,
    cursor: string | undefined,
    limit: number,
  ): Promise<RowCursorPage> {
    const records = await this.prisma.databaseRow.findMany({
      where: { databaseId },
      orderBy: { position: 'asc' },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      include: {
        page: { select: { id: true, title: true, icon: true } },
        cells: true,
      },
    });

    const hasMore = records.length > limit;
    const items = hasMore ? records.slice(0, limit) : records;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    const mapped: RowWithCells[] = items.map((r) => ({
      row: new DatabaseRow({
        id: r.id,
        databaseId: r.databaseId,
        pageId: r.pageId,
        position: r.position,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }),
      cells: r.cells.map((c) => {
        let value: CellValue = { value: '' };
        try {
          value = JSON.parse(c.value) as CellValue;
        } catch {
          value = { value: '' };
        }
        return new DatabaseCell({
          id: c.id,
          rowId: c.rowId,
          propertyId: c.propertyId,
          value,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        });
      }),
      page: { id: r.page.id, title: r.page.title, icon: r.page.icon },
    }));

    return { items: mapped, nextCursor };
  }

  async findById(id: string): Promise<DatabaseRow | null> {
    const record = await this.prisma.databaseRow.findUnique({ where: { id } });
    if (!record) return null;
    return new DatabaseRow({
      id: record.id,
      databaseId: record.databaseId,
      pageId: record.pageId,
      position: record.position,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async getMaxPosition(databaseId: string): Promise<number> {
    const last = await this.prisma.databaseRow.findFirst({
      where: { databaseId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    return last?.position ?? 0;
  }

  async save(row: DatabaseRow): Promise<void> {
    await this.prisma.databaseRow.create({
      data: {
        id: row.id,
        databaseId: row.databaseId,
        pageId: row.pageId,
        position: row.position,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    // DatabaseRow deletion cascades to DatabaseCell; page is cascade-deleted separately
    const row = await this.prisma.databaseRow.findUnique({ where: { id } });
    if (!row) return;
    await this.prisma.databaseRow.delete({ where: { id } });
    // Also delete the linked page
    await this.prisma.page.delete({ where: { id: row.pageId } }).catch(() => {
      // page may already be gone
    });
  }

  async updatePosition(id: string, position: number): Promise<void> {
    await this.prisma.databaseRow.update({
      where: { id },
      data: { position, updatedAt: new Date() },
    });
  }

  async saveCell(cell: DatabaseCell): Promise<void> {
    await this.prisma.databaseCell.create({
      data: {
        id: cell.id,
        rowId: cell.rowId,
        propertyId: cell.propertyId,
        value: JSON.stringify(cell.value),
        createdAt: cell.createdAt,
        updatedAt: cell.updatedAt,
      },
    });
  }

  async upsertCell(
    rowId: string,
    propertyId: string,
    value: CellValue,
  ): Promise<void> {
    await this.prisma.databaseCell.upsert({
      where: { rowId_propertyId: { rowId, propertyId } },
      update: { value: JSON.stringify(value), updatedAt: new Date() },
      create: {
        rowId,
        propertyId,
        value: JSON.stringify(value),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  async deleteCellsByPropertyId(propertyId: string): Promise<void> {
    await this.prisma.databaseCell.deleteMany({ where: { propertyId } });
  }

  async nullifySelectOptionInCells(
    propertyId: string,
    optionId: string,
  ): Promise<void> {
    const cells = await this.prisma.databaseCell.findMany({
      where: { propertyId },
      select: { rowId: true, value: true },
    });

    const toNullify = cells.filter((c) => {
      try {
        const parsed = JSON.parse(c.value) as Record<string, unknown>;
        return (
          parsed['optionId'] === optionId ||
          (Array.isArray(parsed['optionIds']) &&
            (parsed['optionIds'] as string[]).includes(optionId))
        );
      } catch {
        return false;
      }
    });

    await Promise.all(
      toNullify.map((c) => {
        let newValue: Record<string, unknown>;
        try {
          const parsed = JSON.parse(c.value) as Record<string, unknown>;
          if (parsed['optionId'] === optionId) {
            newValue = { optionId: null };
          } else if (Array.isArray(parsed['optionIds'])) {
            newValue = {
              optionIds: (parsed['optionIds'] as string[]).filter(
                (id) => id !== optionId,
              ),
            };
          } else {
            newValue = parsed;
          }
        } catch {
          newValue = { optionId: null };
        }
        return this.prisma.databaseCell.update({
          where: { rowId_propertyId: { rowId: c.rowId, propertyId } },
          data: { value: JSON.stringify(newValue), updatedAt: new Date() },
        });
      }),
    );
  }
}
