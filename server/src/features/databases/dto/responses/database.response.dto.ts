import { Database } from '../../domain/database.entity';

export class DatabaseResponseDto {
  id: string;
  title: string;
  icon: string | null;
  createdAt: string;
  updatedAt: string;

  static from(db: Database): DatabaseResponseDto {
    const dto = new DatabaseResponseDto();
    dto.id = db.id;
    dto.title = db.title;
    dto.icon = db.icon;
    dto.createdAt = db.createdAt.toISOString();
    dto.updatedAt = db.updatedAt.toISOString();
    return dto;
  }
}
