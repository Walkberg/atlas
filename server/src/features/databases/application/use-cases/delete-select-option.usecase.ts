import { Injectable, Inject } from '@nestjs/common';
import { SELECT_OPTIONS_REPOSITORY } from '../../domain/ports/tokens';
import { ROWS_REPOSITORY } from '../../domain/ports/tokens';
import type { ISelectOptionRepository } from '../../domain/ports/i-select-option.repository';
import type { IRowRepository } from '../../domain/ports/i-row.repository';
import { SelectOptionNotFoundError } from '../../domain/errors/select-option.errors';

export interface DeleteSelectOptionCommand {
  optionId: string;
}

@Injectable()
export class DeleteSelectOptionUseCase {
  constructor(
    @Inject(SELECT_OPTIONS_REPOSITORY)
    private readonly optionRepo: ISelectOptionRepository,
    @Inject(ROWS_REPOSITORY)
    private readonly rowRepo: IRowRepository,
  ) {}

  async execute(command: DeleteSelectOptionCommand): Promise<void> {
    const option = await this.optionRepo.findById(command.optionId);
    if (!option) throw new SelectOptionNotFoundError(command.optionId);

    // Nullify all cells that reference this option before deleting
    await this.rowRepo.nullifySelectOptionInCells(
      option.propertyId,
      command.optionId,
    );

    await this.optionRepo.delete(command.optionId);
  }
}
