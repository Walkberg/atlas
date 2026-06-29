import { Inject, Injectable } from '@nestjs/common';
import { MVP_USER_ID } from '../../../../common/mvp-user';
import { DATABASES_REPOSITORY } from '../../domain/ports/tokens';
import type { IDatabaseRepository } from '../../domain/ports/i-database.repository';
import type { Database } from '../../domain/database.entity';

@Injectable()
export class ListDatabasesUseCase {
  constructor(
    @Inject(DATABASES_REPOSITORY) private readonly dbRepo: IDatabaseRepository,
  ) {}

  async execute(): Promise<Database[]> {
    return this.dbRepo.findAll({ userId: MVP_USER_ID });
  }
}
