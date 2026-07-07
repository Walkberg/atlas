import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseFilters,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { DomainExceptionFilter } from '../../common/filters/domain-exception.filter';
import { CreateBlockUseCase } from './application/use-cases/create-block.usecase';
import { ListPageBlocksUseCase } from './application/use-cases/list-page-blocks.usecase';
import { ListBlockChildrenUseCase } from './application/use-cases/list-block-children.usecase';
import { UpdateBlockUseCase } from './application/use-cases/update-block.usecase';
import { DeleteBlockUseCase } from './application/use-cases/delete-block.usecase';
import { MoveBlockUseCase } from './application/use-cases/move-block.usecase';
import { CreateBlockDto } from './dto/requests/create-block.dto';
import { UpdateBlockDto } from './dto/requests/update-block.dto';
import { MoveBlockDto } from './dto/requests/move-block.dto';
import {
  BlockResponseDto,
  BlockCursorListResponseDto,
  BlockListResponseDto,
} from './dto/responses/block.response.dto';

@Controller()
@UseFilters(DomainExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class BlocksController {
  constructor(
    private readonly createBlock: CreateBlockUseCase,
    private readonly listPageBlocks: ListPageBlocksUseCase,
    private readonly listBlockChildren: ListBlockChildrenUseCase,
    private readonly updateBlock: UpdateBlockUseCase,
    private readonly deleteBlock: DeleteBlockUseCase,
    private readonly moveBlock: MoveBlockUseCase,
  ) {}

  // GET /pages/:id/blocks?cursor=xxx&limit=50
  @Get('pages/:id/blocks')
  async getPageBlocks(
    @Param('id') pageId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ): Promise<BlockCursorListResponseDto> {
    const result = await this.listPageBlocks.execute({
      pageId,
      cursor,
      limit: limit ? parseInt(limit, 10) : 50,
    });
    return BlockCursorListResponseDto.from(
      result.items.map(BlockResponseDto.from),
      result.nextCursor,
    );
  }

  // GET /blocks/:id/children
  @Get('blocks/:id/children')
  async listChildren(
    @Param('id') blockId: string,
  ): Promise<BlockListResponseDto> {
    const blocks = await this.listBlockChildren.execute({ blockId });
    return BlockListResponseDto.from(blocks.map(BlockResponseDto.from));
  }

  // POST /blocks
  @Post('blocks')
  async create(@Body() dto: CreateBlockDto): Promise<BlockResponseDto> {
    const block = await this.createBlock.execute({
      pageId: dto.pageId,
      parentId: dto.parentId,
      type: dto.type,
      content: dto.content,
      afterBlockId: dto.afterBlockId,
    });
    return BlockResponseDto.from(block);
  }

  // PATCH /blocks/:id/move
  @Patch('blocks/:id/move')
  async move(
    @Param('id') id: string,
    @Body() dto: MoveBlockDto,
  ): Promise<BlockResponseDto> {
    const block = await this.moveBlock.execute({
      blockId: id,
      beforeId: dto.beforeId,
      afterId: dto.afterId,
    });
    return BlockResponseDto.from(block);
  }

  // PATCH /blocks/:id
  @Patch('blocks/:id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBlockDto,
  ): Promise<BlockResponseDto> {
    const block = await this.updateBlock.execute({
      blockId: id,
      content: dto.content,
      type: dto.type,
    });
    return BlockResponseDto.from(block);
  }

  // DELETE /blocks/:id
  @Delete('blocks/:id')
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.deleteBlock.execute({ blockId: id });
    return { success: true };
  }
}
