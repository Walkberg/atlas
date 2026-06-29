import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpdateDatabaseViewDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsArray()
  filters?: unknown[];

  @IsOptional()
  @IsArray()
  sorts?: unknown[];

  @IsOptional()
  @IsArray()
  visibleProperties?: string[];
}
