import { IsString, IsOptional } from 'class-validator';

export class MoveBlockDto {
  /** Id of the block that should come right before the moved block (null/omitted = first). */
  @IsString()
  @IsOptional()
  beforeId?: string | null;

  /** Id of the block that should come right after the moved block (null/omitted = last). */
  @IsString()
  @IsOptional()
  afterId?: string | null;
}
