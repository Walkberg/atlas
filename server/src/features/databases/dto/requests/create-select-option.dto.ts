import { IsString, IsOptional, MaxLength, MinLength } from 'class-validator';

export class CreateSelectOptionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  label: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  color?: string;
}
