import { Injectable, Inject } from '@nestjs/common';
import { ROWS_REPOSITORY } from '../../domain/ports/tokens';
import type { IRowRepository } from '../../domain/ports/i-row.repository';
import { DatabaseRowNotFoundError } from '../../domain/errors/database.errors';

export interface UpdateRowPositionCommand {
  rowId: string;
  position: number;
}

@Injectable()
export class UpdateRowPositionUseCase {
  constructor(
    @Inject(ROWS_REPOSITORY) private readonly rowRepo: IRowRepository,
  ) {}

  async execute(command: UpdateRowPositionCommand): Promise<void> {
    const row = await this.rowRepo.findById(command.rowId);
    if (!row) throw new DatabaseRowNotFoundError(command.rowId);
    await this.rowRepo.updatePosition(command.rowId, command.position);
  }
}
