import { IsArray, IsIn, IsObject, IsOptional, IsString } from 'class-validator';

export class UpdateDatabaseViewDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn(['TABLE', 'BOARD', 'CALENDAR', 'GALLERY'])
  type?: 'TABLE' | 'BOARD' | 'CALENDAR' | 'GALLERY';

  @IsOptional()
  @IsArray()
  filters?: unknown[];

  @IsOptional()
  @IsArray()
  sorts?: unknown[];

  @IsOptional()
  @IsArray()
  visibleProperties?: string[];

  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;
}
