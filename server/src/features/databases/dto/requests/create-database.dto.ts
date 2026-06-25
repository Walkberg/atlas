import { IsString, IsOptional } from 'class-validator';

export class CreateDatabaseDto {
  @IsOptional()
  @IsString()
  title?: string;
}
