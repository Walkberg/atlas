// Discriminated union of all possible cell values
export type TextCellValue = { value: string };
export type NumberCellValue = { value: number | null };
export type SelectCellValue = { optionId: string | null };
export type MultiSelectCellValue = { optionIds: string[] };
export type DateCellValue = { start: string | null; end?: string | null };
export type CheckboxCellValue = { checked: boolean };

export type CellValue =
  | TextCellValue
  | NumberCellValue
  | SelectCellValue
  | MultiSelectCellValue
  | DateCellValue
  | CheckboxCellValue;

export interface DatabaseCellProps {
  id: string;
  rowId: string;
  propertyId: string;
  value: CellValue;
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseCell {
  readonly id: string;
  readonly rowId: string;
  readonly propertyId: string;
  value: CellValue;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: DatabaseCellProps) {
    this.id = props.id;
    this.rowId = props.rowId;
    this.propertyId = props.propertyId;
    this.value = props.value;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  updateValue(value: CellValue): void {
    this.value = value;
    this.updatedAt = new Date();
  }
}
