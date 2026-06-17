import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseFilters,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { DomainExceptionFilter } from '../../common/filters/domain-exception.filter';
import { MVP_USER_ID } from '../../common/mvp-user';
import { CreatePageUseCase } from './application/use-cases/create-page.usecase';
import { ListPagesUseCase } from './application/use-cases/list-pages.usecase';
import { ArchivePageUseCase } from './application/use-cases/archive-page.usecase';
import { CreatePageDto } from './dto/requests/create-page.dto';
import {
  PageResponseDto,
  PageIdResponseDto,
} from './dto/responses/page.response.dto';
import { PageListResponseDto } from './dto/responses/page-list.response.dto';

@Controller('pages')
@UseFilters(DomainExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true }))
export class PagesController {
  constructor(
    private readonly createPage: CreatePageUseCase,
    private readonly listPages: ListPagesUseCase,
    private readonly archivePage: ArchivePageUseCase,
  ) {}

  @Get()
  async list(): Promise<PageListResponseDto> {
    const pages = await this.listPages.execute({ userId: MVP_USER_ID });
    return PageListResponseDto.from(pages.map(PageResponseDto.from));
  }

  @Post()
  async create(@Body() dto: CreatePageDto): Promise<PageIdResponseDto> {
    const page = await this.createPage.execute({
      userId: MVP_USER_ID,
      title: dto.title,
    });
    return PageIdResponseDto.from(page.id);
  }

  @Delete(':id')
  async archive(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.archivePage.execute({ pageId: id, userId: MVP_USER_ID });
    return { success: true };
  }
}
