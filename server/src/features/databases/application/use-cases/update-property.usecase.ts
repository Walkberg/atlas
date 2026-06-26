import { Injectable, Inject } from '@nestjs/common';
import { PROPERTIES_REPOSITORY } from '../../domain/ports/tokens';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import type { DatabaseProperty, PropertyConfig } from '../../domain/database-property.entity';
import { PropertyType } from '../../domain/database-property.entity';
import { DatabasePropertyNotFoundError } from '../../domain/errors/database.errors';

export interface UpdatePropertyCommand {
  propertyId: string;
  name?: string;
  type?: PropertyType;
  config?: PropertyConfig;
}

@Injectable()
export class UpdatePropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY) private readonly repo: IPropertyRepository,
  ) {}

  async execute(command: UpdatePropertyCommand): Promise<DatabaseProperty> {
    const prop = await this.repo.findById(command.propertyId);
    if (!prop) throw new DatabasePropertyNotFoundError(command.propertyId);

    if (command.name !== undefined) prop.rename(command.name);
    if (command.type !== undefined) prop.updateType(command.type);
    if (command.config !== undefined) prop.updateConfig(command.config);

    await this.repo.update(prop);
    return prop;
  }
}
