import type { AxiosInstance } from "axios";
import api from "@/app/api";
import type { BlocksApi, MoveBlockDto } from "./blocks-api.interface";
import type {
  Block,
  BlockCursorPage,
  CreateBlockDto,
  UpdateBlockDto,
} from "../types";

export class HttpBlocksApi implements BlocksApi {
  private http: AxiosInstance;

  constructor(http?: AxiosInstance) {
    this.http = http ?? api;
  }

  async listPageBlocks(
    pageId: string,
    cursor?: string,
    limit = 50,
  ): Promise<BlockCursorPage> {
    const params: Record<string, string | number> = { limit };
    if (cursor) params.cursor = cursor;
    const res = await this.http.get<BlockCursorPage>(
      `/pages/${pageId}/blocks`,
      { params },
    );
    return res.data;
  }

  async listChildren(blockId: string): Promise<Block[]> {
    const res = await this.http.get<{ items: Block[] }>(
      `/blocks/${blockId}/children`,
    );
    return res.data.items;
  }

  async create(data: CreateBlockDto): Promise<Block> {
    const res = await this.http.post<Block>("/blocks", data);
    return res.data;
  }

  async update(id: string, data: UpdateBlockDto): Promise<Block> {
    const res = await this.http.patch<Block>(`/blocks/${id}`, data);
    return res.data;
  }

  async move(id: string, data: MoveBlockDto): Promise<Block> {
    const res = await this.http.patch<Block>(`/blocks/${id}/move`, data);
    return res.data;
  }

  async delete(id: string): Promise<void> {
    await this.http.delete(`/blocks/${id}`);
  }
}
