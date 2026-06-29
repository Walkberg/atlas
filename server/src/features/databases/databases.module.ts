import { Module } from '@nestjs/common';
import { PagesModule } from '../pages/pages.module';
import { DatabasesController } from './databases.controller';
import { DatabaseViewsController } from './database-views.controller';
import { PropertiesController } from './properties.controller';
import { RowsController } from './rows.controller';
import { DATABASES_REPOSITORY, PROPERTIES_REPOSITORY, ROWS_REPOSITORY } from './domain/ports/tokens';
import { PrismaDatabaseRepository } from './infrastructure/prisma-database.repository';
import { PrismaPropertyRepository } from './infrastructure/prisma-property.repository';
import { PrismaRowRepository } from './infrastructure/prisma-row.repository';
import { CreateDatabaseUseCase } from './application/use-cases/create-database.usecase';
import { GetDatabaseUseCase } from './application/use-cases/get-database.usecase';
import { UpdateDatabaseUseCase } from './application/use-cases/update-database.usecase';
import { DeleteDatabaseUseCase } from './application/use-cases/delete-database.usecase';
import { AddPropertyUseCase } from './application/use-cases/add-property.usecase';
import { UpdatePropertyUseCase } from './application/use-cases/update-property.usecase';
import { DeletePropertyUseCase } from './application/use-cases/delete-property.usecase';
import { CreateRowUseCase } from './application/use-cases/create-row.usecase';
import { ListRowsUseCase } from './application/use-cases/list-rows.usecase';
import { DeleteRowUseCase } from './application/use-cases/delete-row.usecase';
import { UpdateCellUseCase } from './application/use-cases/update-cell.usecase';
import { UpdateDatabaseViewUseCase } from './application/use-cases/update-database-view.usecase';
import { ListDatabasesUseCase } from './application/use-cases/list-databases.usecase';

@Module({
  imports: [PagesModule], // We need CreatePageUseCase and UpdatePageTitleUseCase
  controllers: [DatabasesController, DatabaseViewsController, PropertiesController, RowsController],
  providers: [
    { provide: DATABASES_REPOSITORY, useClass: PrismaDatabaseRepository },
    { provide: PROPERTIES_REPOSITORY, useClass: PrismaPropertyRepository },
    { provide: ROWS_REPOSITORY, useClass: PrismaRowRepository },
    CreateDatabaseUseCase,
    ListDatabasesUseCase,
    GetDatabaseUseCase,
    UpdateDatabaseUseCase,
    DeleteDatabaseUseCase,
    AddPropertyUseCase,
    UpdatePropertyUseCase,
    DeletePropertyUseCase,
    CreateRowUseCase,
    ListRowsUseCase,
    DeleteRowUseCase,
    UpdateCellUseCase,
    UpdateDatabaseViewUseCase,
  ],
})
export class DatabasesModule {}
