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
import { CreateRowUseCase } from './application/use-cases/create-row.usecase';
import { ListRowsUseCase } from './application/use-cases/list-rows.usecase';
import { DeleteRowUseCase } from './application/use-cases/delete-row.usecase';
import { UpdateCellUseCase } from './application/use-cases/update-cell.usecase';
import { UpdateRowPositionUseCase } from './application/use-cases/update-row-position.usecase';
import { UpdateCellDto } from './dto/requests/update-cell.dto';
import { UpdateRowPositionDto } from './dto/requests/update-row-position.dto';
import { RowResponseDto } from './dto/responses/row.response.dto';

@Controller()
@UseFilters(DomainExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class RowsController {
  constructor(
    private readonly createRow: CreateRowUseCase,
    private readonly listRows: ListRowsUseCase,
    private readonly deleteRow: DeleteRowUseCase,
    private readonly updateCell: UpdateCellUseCase,
    private readonly updateRowPosition: UpdateRowPositionUseCase,
  ) {}

  @Post('databases/:id/rows')
  async create(
    @Param('id') databaseId: string,
  ): Promise<{ rowId: string; pageId: string }> {
    return this.createRow.execute({ databaseId });
  }

  @Get('databases/:id/rows')
  async list(
    @Param('id') databaseId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    const result = await this.listRows.execute({
      databaseId,
      cursor,
      limit: limit ? parseInt(limit, 10) : 50,
    });
    return {
      items: result.items.map(RowResponseDto.from),
      nextCursor: result.nextCursor,
    };
  }

  @Delete('rows/:id')
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.deleteRow.execute({ rowId: id });
    return { success: true };
  }

  @Patch('rows/:rowId/cells/:propertyId')
  async updateCellValue(
    @Param('rowId') rowId: string,
    @Param('propertyId') propertyId: string,
    @Body() dto: UpdateCellDto,
  ): Promise<{ success: boolean }> {
    await this.updateCell.execute({ rowId, propertyId, value: dto.value });
    return { success: true };
  }

  @Patch('rows/:id/position')
  async updatePosition(
    @Param('id') id: string,
    @Body() dto: UpdateRowPositionDto,
  ): Promise<{ success: boolean }> {
    await this.updateRowPosition.execute({ rowId: id, position: dto.position });
    return { success: true };
  }
}
