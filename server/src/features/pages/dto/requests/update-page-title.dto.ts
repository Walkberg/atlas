import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class UpdatePageTitleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;
}
