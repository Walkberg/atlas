import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ROWS_REPOSITORY, PROPERTIES_REPOSITORY, DATABASES_REPOSITORY } from '../../domain/ports/tokens';
import type { IRowRepository } from '../../domain/ports/i-row.repository';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import type { IDatabaseRepository } from '../../domain/ports/i-database.repository';
import { DatabaseRow } from '../../domain/database-row.entity';
import { DatabaseCell, type CellValue } from '../../domain/database-cell.entity';
import { DatabaseNotFoundError } from '../../domain/errors/database.errors';
import { CreatePageUseCase } from '../../../pages/application/use-cases/create-page.usecase';
import { MVP_USER_ID } from '../../../../common/mvp-user';

export interface CreateRowCommand {
  databaseId: string;
}

export interface CreateRowResult {
  rowId: string;
  pageId: string;
}

@Injectable()
export class CreateRowUseCase {
  constructor(
    @Inject(ROWS_REPOSITORY) private readonly rowRepo: IRowRepository,
    @Inject(PROPERTIES_REPOSITORY) private readonly propRepo: IPropertyRepository,
    @Inject(DATABASES_REPOSITORY) private readonly dbRepo: IDatabaseRepository,
    private readonly createPage: CreatePageUseCase,
  ) {}

  async execute(command: CreateRowCommand): Promise<CreateRowResult> {
    const db = await this.dbRepo.findById(command.databaseId);
    if (!db) throw new DatabaseNotFoundError(command.databaseId);

    // 1. Create linked page
    const page = await this.createPage.execute({
      userId: MVP_USER_ID,
      title: '', // Empty title initially
    });

    // 2. Create row
    const maxPos = await this.rowRepo.getMaxPosition(command.databaseId);
    const now = new Date();
    const row = new DatabaseRow({
      id: randomUUID(),
      databaseId: command.databaseId,
      pageId: page.id,
      position: maxPos + 1,
      createdAt: now,
      updatedAt: now,
    });
    await this.rowRepo.save(row);

    // 3. Initialize cells for all properties
    const properties = await this.propRepo.findByDatabaseId(command.databaseId);
    for (const prop of properties) {
      // Default value based on type
      let value: CellValue = { value: '' }; // Fallback
      if (prop.type === 'NUMBER') value = { value: null };
      if (prop.type === 'SELECT') value = { optionId: null };
      if (prop.type === 'MULTI_SELECT') value = { optionIds: [] };
      if (prop.type === 'DATE') value = { start: null };
      if (prop.type === 'CHECKBOX') value = { checked: false };

      const cell = new DatabaseCell({
        id: randomUUID(),
        rowId: row.id,
        propertyId: prop.id,
        value,
        createdAt: now,
        updatedAt: now,
      });
      await this.rowRepo.saveCell(cell);
    }

    return { rowId: row.id, pageId: page.id };
  }
}
