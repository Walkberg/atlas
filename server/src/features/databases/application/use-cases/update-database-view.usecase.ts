import { Injectable, Inject } from '@nestjs/common';
import { PROPERTIES_REPOSITORY } from '../../domain/ports/tokens';
import type { IPropertyRepository } from '../../domain/ports/i-property.repository';
import { DatabaseViewNotFoundError } from '../../domain/errors/database.errors';
import { ViewType } from '../../domain/database-view.entity';

export interface UpdateDatabaseViewCommand {
  viewId: string;
  name?: string;
  type?: 'TABLE' | 'BOARD' | 'CALENDAR' | 'GALLERY';
  filters?: unknown[];
  sorts?: unknown[];
  visibleProperties?: string[];
  config?: Record<string, unknown>;
}

@Injectable()
export class UpdateDatabaseViewUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly propRepo: IPropertyRepository,
  ) {}

  async execute(command: UpdateDatabaseViewCommand): Promise<void> {
    const view = await this.propRepo.findViewById(command.viewId);
    if (!view) throw new DatabaseViewNotFoundError(command.viewId);

    if (command.name !== undefined) view.name = command.name;
    if (command.type !== undefined) view.type = command.type as ViewType;
    if (command.filters !== undefined) view.filters = command.filters;
    if (command.sorts !== undefined) view.sorts = command.sorts;
    if (command.visibleProperties !== undefined) {
      view.visibleProperties = command.visibleProperties;
    }
    if (command.config !== undefined) view.config = command.config;
    view.updatedAt = new Date();

    await this.propRepo.updateView(view);
  }
}
