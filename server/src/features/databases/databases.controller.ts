import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { DomainExceptionFilter } from '../../common/filters/domain-exception.filter';
import { CreateDatabaseUseCase } from './application/use-cases/create-database.usecase';
import { ListDatabasesUseCase } from './application/use-cases/list-databases.usecase';
import { GetDatabaseUseCase } from './application/use-cases/get-database.usecase';
import { UpdateDatabaseUseCase } from './application/use-cases/update-database.usecase';
import { DeleteDatabaseUseCase } from './application/use-cases/delete-database.usecase';
import { CreateDatabaseDto } from './dto/requests/create-database.dto';
import { UpdateDatabaseDto } from './dto/requests/update-database.dto';
import { DatabaseResponseDto } from './dto/responses/database.response.dto';
import { PropertyResponseDto } from './dto/responses/property.response.dto';
import { RowResponseDto } from './dto/responses/row.response.dto';
import { DatabaseView } from './domain/database-view.entity'; // Quick mapped response

@Controller('databases')
@UseFilters(DomainExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class DatabasesController {
  constructor(
    private readonly createDatabase: CreateDatabaseUseCase,
    private readonly listDatabases: ListDatabasesUseCase,
    private readonly getDatabase: GetDatabaseUseCase,
    private readonly updateDatabase: UpdateDatabaseUseCase,
    private readonly deleteDatabase: DeleteDatabaseUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateDatabaseDto): Promise<{ id: string }> {
    const result = await this.createDatabase.execute(dto);
    return { id: result.database.id };
  }

  @Get()
  async list(): Promise<DatabaseResponseDto[]> {
    const databases = await this.listDatabases.execute();
    return databases.map(DatabaseResponseDto.from);
  }

  @Get(':id')
  async get(
    @Param('id') id: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    const result = await this.getDatabase.execute({
      databaseId: id,
      cursor,
      limit: limit ? parseInt(limit, 10) : 50,
    });

    return {
      database: DatabaseResponseDto.from(result.database),
      properties: result.properties.map(PropertyResponseDto.from),
      views: result.views, // Raw mapping for now
      rows: {
        items: result.rows.items.map(RowResponseDto.from),
        nextCursor: result.rows.nextCursor,
      },
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateDatabaseDto): Promise<{ success: boolean }> {
    await this.updateDatabase.execute({ databaseId: id, ...dto });
    return { success: true };
  }

  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.deleteDatabase.execute({ databaseId: id });
    return { success: true };
  }
}
