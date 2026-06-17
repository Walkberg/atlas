import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreatePageDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;
}
