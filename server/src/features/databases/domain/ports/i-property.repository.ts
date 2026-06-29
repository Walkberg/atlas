import type { DatabaseProperty } from '../database-property.entity';
import type { DatabaseView } from '../database-view.entity';

export interface IPropertyRepository {
  findByDatabaseId(databaseId: string): Promise<DatabaseProperty[]>;
  findById(id: string): Promise<DatabaseProperty | null>;
  getMaxPosition(databaseId: string): Promise<number>;
  save(entity: DatabaseProperty): Promise<void>;
  update(entity: DatabaseProperty): Promise<void>;
  delete(id: string): Promise<void>;
  // Views
  saveView(view: DatabaseView): Promise<void>;
  findViewById(id: string): Promise<DatabaseView | null>;
  findViewsByDatabaseId(databaseId: string): Promise<DatabaseView[]>;
  updateView(view: DatabaseView): Promise<void>;
}
