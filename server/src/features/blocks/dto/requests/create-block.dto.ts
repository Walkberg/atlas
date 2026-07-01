import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { BlockType } from '../../domain/block.entity';

export class CreateBlockDto {
  @IsString()
  @IsNotEmpty()
  pageId: string;

  @IsString()
  @IsOptional()
  parentId?: string | null;

  @IsEnum(BlockType)
  type: BlockType;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  afterBlockId?: string;
}
