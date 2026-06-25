import { IsString, IsOptional, IsObject } from 'class-validator';
import type { PropertyConfig } from '../../domain/database-property.entity';

export class UpdatePropertyDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsObject()
  config?: PropertyConfig;
}
