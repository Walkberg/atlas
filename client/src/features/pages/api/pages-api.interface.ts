import type { Page, CreatePageDto } from "../types";

export interface PagesApi {
  list(): Promise<Page[]>;
  create(data: CreatePageDto): Promise<{ id: string }>;
  archive(id: string): Promise<void>;
}
