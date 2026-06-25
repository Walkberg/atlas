import { Injectable, Inject } from '@nestjs/common';
import { ROWS_REPOSITORY } from '../../domain/ports/tokens';
import type { IRowRepository, RowCursorPage } from '../../domain/ports/i-row.repository';

export interface ListRowsCommand {
  databaseId: string;
  cursor?: string;
  limit?: number;
}

@Injectable()
export class ListRowsUseCase {
  constructor(
    @Inject(ROWS_REPOSITORY) private readonly rowRepo: IRowRepository,
  ) {}

  async execute(command: ListRowsCommand): Promise<RowCursorPage> {
    return this.rowRepo.findByDatabaseId(
      command.databaseId,
      command.cursor,
      command.limit ?? 50,
    );
  }
}
