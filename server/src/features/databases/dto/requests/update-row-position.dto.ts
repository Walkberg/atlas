import { IsNumber } from 'class-validator';

export class UpdateRowPositionDto {
  @IsNumber()
  position!: number;
}
