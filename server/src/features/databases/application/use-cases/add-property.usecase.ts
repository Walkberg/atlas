import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PROPERTIES_REPOSITORY } from '../../domain/ports/tokens';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import {
  DatabaseProperty,
  PropertyType,
  type PropertyConfig,
} from '../../domain/database-property.entity';

export interface AddPropertyCommand {
  databaseId: string;
  name: string;
  type: PropertyType;
  config?: PropertyConfig;
}

@Injectable()
export class AddPropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY) private readonly repo: IPropertyRepository,
  ) {}

  async execute(command: AddPropertyCommand): Promise<DatabaseProperty> {
    const maxPos = await this.repo.getMaxPosition(command.databaseId);
    const now = new Date();

    const property = new DatabaseProperty({
      id: randomUUID(),
      databaseId: command.databaseId,
      name: command.name,
      type: command.type,
      position: maxPos + 1,
      config: command.config ?? {},
      createdAt: now,
      updatedAt: now,
    });

    await this.repo.save(property);
    return property;
  }
}
