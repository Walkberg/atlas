import { Injectable, Inject } from '@nestjs/common';
import { DATABASES_REPOSITORY } from '../../domain/ports/tokens';
import type { IDatabaseRepository } from '../../domain/ports/i-database.repository';
import { DatabaseNotFoundError } from '../../domain/errors/database.errors';

export interface DeleteDatabaseCommand {
  databaseId: string;
}

@Injectable()
export class DeleteDatabaseUseCase {
  constructor(
    @Inject(DATABASES_REPOSITORY) private readonly repo: IDatabaseRepository,
  ) {}

  async execute(command: DeleteDatabaseCommand): Promise<void> {
    const db = await this.repo.findById(command.databaseId);
    if (!db) throw new DatabaseNotFoundError(command.databaseId);
    await this.repo.delete(command.databaseId);
  }
}
