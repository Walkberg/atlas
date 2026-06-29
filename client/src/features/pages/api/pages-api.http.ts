import type { AxiosInstance } from "axios";
import api from "@/app/api";
import type { PagesApi } from "./pages-api.interface";
import type {
  Page,
  CreatePageDto,
  UpdatePageTitleDto,
  UpdatePageIconDto,
} from "../types";

interface PageDto {
  id: string;
  userId: string;
  parentId: string | null;
  title: string;
  icon: string | null;
  cover: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

function dtoToModel(dto: PageDto): Page {
  return {
    id: dto.id,
    userId: dto.userId,
    parentId: dto.parentId,
    title: dto.title,
    icon: dto.icon,
    cover: dto.cover,
    isArchived: dto.isArchived,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

export class HttpPagesApi implements PagesApi {
  private http: AxiosInstance;

  constructor(http?: AxiosInstance) {
    this.http = http ?? api;
  }

  async list(): Promise<Page[]> {
    const res = await this.http.get<{ items: PageDto[] }>("/pages");
    return res.data.items.map(dtoToModel);
  }

  async create(data: CreatePageDto): Promise<{ id: string }> {
    const res = await this.http.post<{ id: string }>("/pages", data);
    return res.data;
  }

  async archive(id: string): Promise<void> {
    await this.http.delete(`/pages/${id}`);
  }

  async updateTitle(id: string, data: UpdatePageTitleDto): Promise<void> {
    await this.http.patch(`/pages/${id}/title`, data);
  }

  async updateIcon(id: string, data: UpdatePageIconDto): Promise<void> {
    await this.http.patch(`/pages/${id}/icon`, data);
  }
}
