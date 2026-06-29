import { Body, Controller, Param, Patch, UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { DomainExceptionFilter } from '../../common/filters/domain-exception.filter';
import { UpdateDatabaseViewUseCase } from './application/use-cases/update-database-view.usecase';
import { UpdateDatabaseViewDto } from './dto/requests/update-database-view.dto';

@Controller('database-views')
@UseFilters(DomainExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class DatabaseViewsController {
  constructor(private readonly updateDatabaseView: UpdateDatabaseViewUseCase) {}

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateDatabaseViewDto,
  ): Promise<{ success: boolean }> {
    await this.updateDatabaseView.execute({ viewId: id, ...dto });
    return { success: true };
  }
}
