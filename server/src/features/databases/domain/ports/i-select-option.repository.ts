import type { SelectOption } from '../select-option.entity';

export interface ISelectOptionRepository {
  findByPropertyId(propertyId: string): Promise<SelectOption[]>;
  findByPropertyIds(propertyIds: string[]): Promise<SelectOption[]>;
  findById(id: string): Promise<SelectOption | null>;
  getMaxPosition(propertyId: string): Promise<number>;
  save(entity: SelectOption): Promise<void>;
  update(entity: SelectOption): Promise<void>;
  delete(id: string): Promise<void>;
}
