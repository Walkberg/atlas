import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { SELECT_OPTIONS_REPOSITORY } from '../../domain/ports/tokens';
import type { ISelectOptionRepository } from '../../domain/ports/i-select-option.repository';
import { SelectOption } from '../../domain/select-option.entity';

export interface CreateSelectOptionCommand {
  propertyId: string;
  label: string;
  color?: string;
}

@Injectable()
export class CreateSelectOptionUseCase {
  constructor(
    @Inject(SELECT_OPTIONS_REPOSITORY)
    private readonly repo: ISelectOptionRepository,
  ) {}

  async execute(command: CreateSelectOptionCommand): Promise<SelectOption> {
    const maxPos = await this.repo.getMaxPosition(command.propertyId);
    const now = new Date();

    const option = new SelectOption({
      id: randomUUID(),
      propertyId: command.propertyId,
      label: command.label,
      color: command.color ?? '#e5e7eb',
      position: maxPos + 1,
      createdAt: now,
      updatedAt: now,
    });

    await this.repo.save(option);
    return option;
  }
}
