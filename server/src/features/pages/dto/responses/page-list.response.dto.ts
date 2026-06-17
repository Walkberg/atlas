import type { PageResponseDto } from './page.response.dto';

export class PageListResponseDto {
  items: PageResponseDto[];

  static from(items: PageResponseDto[]): PageListResponseDto {
    const dto = new PageListResponseDto();
    dto.items = items;
    return dto;
  }
}
