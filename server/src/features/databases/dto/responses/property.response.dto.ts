import {
  DatabaseProperty,
  PropertyType,
  type PropertyConfig,
} from '../../domain/database-property.entity';
import { SelectOptionResponseDto } from './select-option.response.dto';

export class PropertyResponseDto {
  id: string;
  databaseId: string;
  name: string;
  type: PropertyType;
  position: number;
  config: PropertyConfig;
  selectOptions: SelectOptionResponseDto[];
  createdAt: string;
  updatedAt: string;

  static from(prop: DatabaseProperty): PropertyResponseDto {
    const dto = new PropertyResponseDto();
    dto.id = prop.id;
    dto.databaseId = prop.databaseId;
    dto.name = prop.name;
    dto.type = prop.type;
    dto.position = prop.position;
    dto.config = prop.config;
    dto.selectOptions = (prop.selectOptions ?? []).map(
      SelectOptionResponseDto.from,
    );
    dto.createdAt = prop.createdAt.toISOString();
    dto.updatedAt = prop.updatedAt.toISOString();
    return dto;
  }
}
