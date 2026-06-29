import {
  Controller,
  Get,
  Post,
  Patch,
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
import { UpdatePageTitleUseCase } from './application/use-cases/update-page-title.usecase';
import { UpdatePageIconUseCase } from './application/use-cases/update-page-icon.usecase';
import { CreatePageDto } from './dto/requests/create-page.dto';
import { UpdatePageTitleDto } from './dto/requests/update-page-title.dto';
import { UpdatePageIconDto } from './dto/requests/update-page-icon.dto';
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
    private readonly updatePageTitle: UpdatePageTitleUseCase,
    private readonly updatePageIcon: UpdatePageIconUseCase,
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
      parentId: dto.parentId,
    });
    return PageIdResponseDto.from(page.id);
  }

  @Patch(':id/title')
  async updateTitle(
    @Param('id') id: string,
    @Body() dto: UpdatePageTitleDto,
  ): Promise<{ success: boolean }> {
    await this.updatePageTitle.execute({
      pageId: id,
      userId: MVP_USER_ID,
      title: dto.title,
    });
    return { success: true };
  }

  @Patch(':id/icon')
  async updateIcon(
    @Param('id') id: string,
    @Body() dto: UpdatePageIconDto,
  ): Promise<{ success: boolean }> {
    await this.updatePageIcon.execute({
      pageId: id,
      userId: MVP_USER_ID,
      icon: dto.icon ?? null,
    });
    return { success: true };
  }

  @Delete(':id')
  async archive(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.archivePage.execute({ pageId: id, userId: MVP_USER_ID });
    return { success: true };
  }
}
