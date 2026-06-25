import { IsString, IsOptional } from 'class-validator';

export class UpdateDatabaseDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  icon?: string | null;
}
