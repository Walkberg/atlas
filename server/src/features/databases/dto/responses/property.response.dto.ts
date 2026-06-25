import { DatabaseProperty, PropertyType, type PropertyConfig } from '../../domain/database-property.entity';

export class PropertyResponseDto {
  id: string;
  databaseId: string;
  name: string;
  type: PropertyType;
  position: number;
  config: PropertyConfig;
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
    dto.createdAt = prop.createdAt.toISOString();
    dto.updatedAt = prop.updatedAt.toISOString();
    return dto;
  }
}
