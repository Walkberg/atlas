import type { SelectOption } from '../../domain/select-option.entity';

export class SelectOptionResponseDto {
  id: string;
  propertyId: string;
  label: string;
  color: string;
  position: number;
  createdAt: string;
  updatedAt: string;

  static from(option: SelectOption): SelectOptionResponseDto {
    const dto = new SelectOptionResponseDto();
    dto.id = option.id;
    dto.propertyId = option.propertyId;
    dto.label = option.label;
    dto.color = option.color;
    dto.position = option.position;
    dto.createdAt = option.createdAt.toISOString();
    dto.updatedAt = option.updatedAt.toISOString();
    return dto;
  }
}
