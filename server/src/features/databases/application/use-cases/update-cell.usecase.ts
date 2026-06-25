import { Injectable, Inject } from '@nestjs/common';
import { ROWS_REPOSITORY, PROPERTIES_REPOSITORY } from '../../domain/ports/tokens';
import type { IRowRepository } from '../../domain/ports/i-row.repository';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import type { CellValue } from '../../domain/database-cell.entity';
import { DatabaseRowNotFoundError, DatabasePropertyNotFoundError } from '../../domain/errors/database.errors';
import { PropertyType } from '../../domain/database-property.entity';
import { UpdatePageTitleUseCase } from '../../../pages/application/use-cases/update-page-title.usecase';
import { MVP_USER_ID } from '../../../../common/mvp-user';

export interface UpdateCellCommand {
  rowId: string;
  propertyId: string;
  value: CellValue;
}

@Injectable()
export class UpdateCellUseCase {
  constructor(
    @Inject(ROWS_REPOSITORY) private readonly rowRepo: IRowRepository,
    @Inject(PROPERTIES_REPOSITORY) private readonly propRepo: IPropertyRepository,
    private readonly updatePageTitle: UpdatePageTitleUseCase,
  ) {}

  async execute(command: UpdateCellCommand): Promise<void> {
    const row = await this.rowRepo.findById(command.rowId);
    if (!row) throw new DatabaseRowNotFoundError(command.rowId);

    const prop = await this.propRepo.findById(command.propertyId);
    if (!prop) throw new DatabasePropertyNotFoundError(command.propertyId);

    // Update cell value
    await this.rowRepo.upsertCell(command.rowId, command.propertyId, command.value);

    // If property is TITLE, sync the page title
    if (prop.type === PropertyType.TITLE) {
      const titleValue = (command.value as { value?: string })?.value || '';
      await this.updatePageTitle.execute({
        pageId: row.pageId,
        userId: MVP_USER_ID,
        title: titleValue,
      });
    }
  }
}
