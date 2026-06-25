import { IsString, IsNotEmpty, IsEnum, IsOptional, IsObject } from 'class-validator';
import { PropertyType, type PropertyConfig } from '../../domain/database-property.entity';

export class AddPropertyDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(PropertyType)
  type: PropertyType;

  @IsOptional()
  @IsObject()
  config?: PropertyConfig;
}
