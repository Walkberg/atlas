import type { Page } from '../page.entity';

export interface IPageRepository {
  findAll(filter: { userId: string }): Promise<Page[]>;
  findById(id: string): Promise<Page | null>;
  save(entity: Page): Promise<void>;
  update(entity: Page): Promise<void>;
}
