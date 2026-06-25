import { IsDefined } from 'class-validator';
import type { CellValue } from '../../domain/database-cell.entity';

export class UpdateCellDto {
  @IsDefined()
  value: CellValue;
}
