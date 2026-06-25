import 'dotenv/config';
import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma.module';
import { PagesModule } from './features/pages/pages.module';
import { BlocksModule } from './features/blocks/blocks.module';
import { DatabasesModule } from './features/databases/databases.module';

@Module({
  imports: [PrismaModule, PagesModule, BlocksModule, DatabasesModule],
})
export class AppModule {}
