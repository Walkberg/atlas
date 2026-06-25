import { Injectable, Inject } from '@nestjs/common';
import { DATABASES_REPOSITORY } from '../../domain/ports/tokens';
import type { IDatabaseRepository } from '../../domain/ports/i-database.repository';
import { DatabaseNotFoundError } from '../../domain/errors/database.errors';

export interface UpdateDatabaseCommand {
  databaseId: string;
  title?: string;
  icon?: string | null;
}

@Injectable()
export class UpdateDatabaseUseCase {
  constructor(
    @Inject(DATABASES_REPOSITORY) private readonly repo: IDatabaseRepository,
  ) {}

  async execute(command: UpdateDatabaseCommand): Promise<void> {
    const db = await this.repo.findById(command.databaseId);
    if (!db) throw new DatabaseNotFoundError(command.databaseId);

    if (command.title !== undefined) db.rename(command.title);
    if (command.icon !== undefined) db.updateIcon(command.icon);

    await this.repo.update(db);
  }
}
