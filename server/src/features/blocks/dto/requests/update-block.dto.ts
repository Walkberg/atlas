import { IsString, IsOptional } from 'class-validator';

export class UpdateBlockDto {
  @IsString()
  @IsOptional()
  content?: string;
}
