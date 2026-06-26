import { IsString, IsOptional, IsObject, IsEnum } from 'class-validator';
import { PropertyType, type PropertyConfig } from '../../domain/database-property.entity';

export class UpdatePropertyDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(PropertyType)
  type?: PropertyType;

  @IsOptional()
  @IsObject()
  config?: PropertyConfig;
}
