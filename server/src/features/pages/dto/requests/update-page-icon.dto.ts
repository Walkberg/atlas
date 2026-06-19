import { IsString, IsOptional, MaxLength } from 'class-validator';

export class UpdatePageIconDto {
  @IsOptional()
  @IsString()
  @MaxLength(10)
  icon: string | null;
}
