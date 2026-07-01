import { Injectable, Inject } from '@nestjs/common';
import { SELECT_OPTIONS_REPOSITORY } from '../../domain/ports/tokens';
import type { ISelectOptionRepository } from '../../domain/ports/i-select-option.repository';
import { SelectOption } from '../../domain/select-option.entity';
import { SelectOptionNotFoundError } from '../../domain/errors/select-option.errors';

export interface UpdateSelectOptionCommand {
  optionId: string;
  label?: string;
  color?: string;
}

@Injectable()
export class UpdateSelectOptionUseCase {
  constructor(
    @Inject(SELECT_OPTIONS_REPOSITORY)
    private readonly repo: ISelectOptionRepository,
  ) {}

  async execute(command: UpdateSelectOptionCommand): Promise<SelectOption> {
    const option = await this.repo.findById(command.optionId);
    if (!option) throw new SelectOptionNotFoundError(command.optionId);

    if (command.label !== undefined) option.updateLabel(command.label);
    if (command.color !== undefined) option.updateColor(command.color);

    await this.repo.update(option);
    return option;
  }
}
