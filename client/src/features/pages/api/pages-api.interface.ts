import type {
  Page,
  CreatePageDto,
  UpdatePageTitleDto,
  UpdatePageIconDto,
} from "../types";

export interface PagesApi {
  list(): Promise<Page[]>;
  create(data: CreatePageDto): Promise<{ id: string }>;
  updateTitle(id: string, data: UpdatePageTitleDto): Promise<void>;
  updateIcon(id: string, data: UpdatePageIconDto): Promise<void>;
  archive(id: string): Promise<void>;
}
