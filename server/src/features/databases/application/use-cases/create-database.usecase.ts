import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DATABASES_REPOSITORY } from '../../domain/ports/tokens';
import { PROPERTIES_REPOSITORY } from '../../domain/ports/tokens';
import type { IDatabaseRepository } from '../../domain/ports/i-database.repository';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import { Database } from '../../domain/database.entity';
import {
  DatabaseProperty,
  PropertyType,
} from '../../domain/database-property.entity';
import { DatabaseView, ViewType } from '../../domain/database-view.entity';
import { MVP_USER_ID } from '../../../../common/mvp-user';

export interface CreateDatabaseCommand {
  title?: string;
}

export interface CreateDatabaseResult {
  database: Database;
  titleProperty: DatabaseProperty;
}

@Injectable()
export class CreateDatabaseUseCase {
  constructor(
    @Inject(DATABASES_REPOSITORY) private readonly dbRepo: IDatabaseRepository,
    @Inject(PROPERTIES_REPOSITORY)
    private readonly propRepo: IPropertyRepository,
  ) {}

  async execute(command: CreateDatabaseCommand): Promise<CreateDatabaseResult> {
    const now = new Date();

    // 1. Create database
    const database = new Database({
      id: randomUUID(),
      userId: MVP_USER_ID,
      title: command.title ?? 'Sans titre',
      icon: null,
      createdAt: now,
      updatedAt: now,
    });
    await this.dbRepo.save(database);

    // 2. Auto-create mandatory TITLE property
    const titleProperty = new DatabaseProperty({
      id: randomUUID(),
      databaseId: database.id,
      name: 'Nom',
      type: PropertyType.TITLE,
      position: 1,
      config: {},
      createdAt: now,
      updatedAt: now,
    });
    await this.propRepo.save(titleProperty);

    // 3. Auto-create default TABLE view
    const defaultView = new DatabaseView({
      id: randomUUID(),
      databaseId: database.id,
      name: 'Vue par défaut',
      type: ViewType.TABLE,
      filters: [],
      sorts: [],
      visibleProperties: [titleProperty.id],
      config: {},
      createdAt: now,
      updatedAt: now,
    });
    await this.propRepo.saveView(defaultView);

    return { database, titleProperty };
  }
}
