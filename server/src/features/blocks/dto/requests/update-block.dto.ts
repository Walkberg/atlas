import { IsString, IsOptional, IsEnum } from 'class-validator';
import { BlockType } from '../../domain/block.entity';

export class UpdateBlockDto {
  @IsString()
  @IsOptional()
  content?: string;

  @IsEnum(BlockType)
  @IsOptional()
  type?: BlockType;
}
