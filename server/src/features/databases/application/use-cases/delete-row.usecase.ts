import { Injectable, Inject } from '@nestjs/common';
import { ROWS_REPOSITORY } from '../../domain/ports/tokens';
import type { IRowRepository } from '../../domain/ports/i-row.repository';
import { DatabaseRowNotFoundError } from '../../domain/errors/database.errors';

export interface DeleteRowCommand {
  rowId: string;
}

@Injectable()
export class DeleteRowUseCase {
  constructor(
    @Inject(ROWS_REPOSITORY) private readonly rowRepo: IRowRepository,
  ) {}

  async execute(command: DeleteRowCommand): Promise<void> {
    const row = await this.rowRepo.findById(command.rowId);
    if (!row) throw new DatabaseRowNotFoundError(command.rowId);

    // Repository will handle deleting cells and the associated page
    await this.rowRepo.delete(command.rowId);
  }
}
