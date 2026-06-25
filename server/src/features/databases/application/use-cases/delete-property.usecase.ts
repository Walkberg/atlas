import { Injectable, Inject } from '@nestjs/common';
import { PROPERTIES_REPOSITORY } from '../../domain/ports/tokens';
import { ROWS_REPOSITORY } from '../../domain/ports/tokens';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import type { IRowRepository } from '../../domain/ports/i-row.repository';
import { PropertyType } from '../../domain/database-property.entity';
import {
  DatabasePropertyNotFoundError,
  CannotDeleteTitlePropertyError,
} from '../../domain/errors/database.errors';

export interface DeletePropertyCommand {
  propertyId: string;
}

@Injectable()
export class DeletePropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY) private readonly propRepo: IPropertyRepository,
    @Inject(ROWS_REPOSITORY) private readonly rowRepo: IRowRepository,
  ) {}

  async execute(command: DeletePropertyCommand): Promise<void> {
    const prop = await this.propRepo.findById(command.propertyId);
    if (!prop) throw new DatabasePropertyNotFoundError(command.propertyId);

    // Cannot delete the mandatory TITLE property
    if (prop.type === PropertyType.TITLE) {
      throw new CannotDeleteTitlePropertyError();
    }

    // Delete all cells for this property (cascade already handles it, but explicit for clarity)
    await this.rowRepo.deleteCellsByPropertyId(command.propertyId);
    await this.propRepo.delete(command.propertyId);
  }
}
