import { Injectable, Inject } from '@nestjs/common';
import { DATABASES_REPOSITORY } from '../../domain/ports/tokens';
import { PROPERTIES_REPOSITORY } from '../../domain/ports/tokens';
import { ROWS_REPOSITORY } from '../../domain/ports/tokens';
import type { IDatabaseRepository } from '../../domain/ports/i-database.repository';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import type { IRowRepository, RowWithCells } from '../../domain/ports/i-row.repository';
import type { Database } from '../../domain/database.entity';
import type { DatabaseProperty } from '../../domain/database-property.entity';
import type { DatabaseView } from '../../domain/database-view.entity';
import { DatabaseNotFoundError } from '../../domain/errors/database.errors';

export interface GetDatabaseCommand {
  databaseId: string;
  cursor?: string;
  limit?: number;
}

export interface GetDatabaseResult {
  database: Database;
  properties: DatabaseProperty[];
  views: DatabaseView[];
  rows: { items: RowWithCells[]; nextCursor: string | null };
}

@Injectable()
export class GetDatabaseUseCase {
  constructor(
    @Inject(DATABASES_REPOSITORY) private readonly dbRepo: IDatabaseRepository,
    @Inject(PROPERTIES_REPOSITORY) private readonly propRepo: IPropertyRepository,
    @Inject(ROWS_REPOSITORY) private readonly rowRepo: IRowRepository,
  ) {}

  async execute(command: GetDatabaseCommand): Promise<GetDatabaseResult> {
    const database = await this.dbRepo.findById(command.databaseId);
    if (!database) throw new DatabaseNotFoundError(command.databaseId);

    const [properties, views, rows] = await Promise.all([
      this.propRepo.findByDatabaseId(command.databaseId),
      this.propRepo.findViewsByDatabaseId(command.databaseId),
      this.rowRepo.findByDatabaseId(
        command.databaseId,
        command.cursor,
        command.limit ?? 50,
      ),
    ]);

    return { database, properties, views, rows };
  }
}
