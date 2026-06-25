import type { Database } from '../database.entity';

export interface IDatabaseRepository {
  findById(id: string): Promise<Database | null>;
  findAll(filter: { userId: string }): Promise<Database[]>;
  save(entity: Database): Promise<void>;
  update(entity: Database): Promise<void>;
  delete(id: string): Promise<void>;
}
