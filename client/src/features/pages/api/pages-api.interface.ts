import type { Page, CreatePageDto, UpdatePageTitleDto } from "../types";

export interface PagesApi {
  list(): Promise<Page[]>;
  create(data: CreatePageDto): Promise<{ id: string }>;
  updateTitle(id: string, data: UpdatePageTitleDto): Promise<void>;
  archive(id: string): Promise<void>;
}
