import type { RowWithCells } from '../../domain/ports/i-row.repository';
import type { CellValue } from '../../domain/database-cell.entity';

export class RowResponseDto {
  id: string;
  pageId: string;
  position: number;
  page: {
    id: string;
    title: string;
    icon: string | null;
  };
  cells: Record<string, CellValue>; // propertyId -> value

  static from({ row, cells, page }: RowWithCells): RowResponseDto {
    const dto = new RowResponseDto();
    dto.id = row.id;
    dto.pageId = row.pageId;
    dto.position = row.position;
    dto.page = {
      id: page.id,
      title: page.title,
      icon: page.icon,
    };
    dto.cells = {};
    for (const cell of cells) {
      dto.cells[cell.propertyId] = cell.value;
    }
    return dto;
  }
}
