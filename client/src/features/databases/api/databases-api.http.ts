import type { AxiosInstance } from "axios";
import api from "@/app/api";
import type { DatabasesApi } from "./databases-api.interface";
import type {
  DatabaseProperty,
  PropertyType,
  PropertyConfig,
  DatabaseRow,
  DatabaseDetail,
  CellValue,
  DatabaseFilter,
  DatabaseSort,
  Database,
  SelectOption,
} from "../types";

export class HttpDatabasesApi implements DatabasesApi {
  private http: AxiosInstance;

  constructor(http?: AxiosInstance) {
    this.http = http ?? api;
  }

  async list(): Promise<Database[]> {
    const res = await this.http.get<Database[]>("/databases");
    return res.data;
  }

  async create(data: { title?: string }): Promise<{ id: string }> {
    const res = await this.http.post<{ id: string }>("/databases", data);
    return res.data;
  }

  async getById(
    id: string,
    opts?: { cursor?: string; limit?: number },
  ): Promise<DatabaseDetail> {
    const params: Record<string, string | number> = {};
    if (opts?.cursor) params.cursor = opts.cursor;
    if (opts?.limit) params.limit = opts.limit;

    const res = await this.http.get<DatabaseDetail>(`/databases/${id}`, {
      params,
    });
    return res.data;
  }

  async updateDatabase(
    id: string,
    data: { title?: string; icon?: string | null },
  ): Promise<void> {
    await this.http.patch(`/databases/${id}`, data);
  }

  async deleteDatabase(id: string): Promise<void> {
    await this.http.delete(`/databases/${id}`);
  }

  async updateView(
    viewId: string,
    data: {
      name?: string;
      type?: string;
      filters?: DatabaseFilter[];
      sorts?: DatabaseSort[];
      visibleProperties?: string[];
      config?: { groupByPropertyId?: string };
    },
  ): Promise<void> {
    await this.http.patch(`/database-views/${viewId}`, data);
  }

  async addProperty(
    databaseId: string,
    data: { name: string; type: PropertyType; config?: PropertyConfig },
  ): Promise<DatabaseProperty> {
    const res = await this.http.post<DatabaseProperty>(
      `/databases/${databaseId}/properties`,
      data,
    );
    return res.data;
  }

  async updateProperty(
    propertyId: string,
    data: { name?: string; type?: PropertyType; config?: PropertyConfig },
  ): Promise<DatabaseProperty> {
    const res = await this.http.patch<DatabaseProperty>(
      `/properties/${propertyId}`,
      data,
    );
    return res.data;
  }

  async deleteProperty(propertyId: string): Promise<void> {
    await this.http.delete(`/properties/${propertyId}`);
  }

  async createRow(
    databaseId: string,
  ): Promise<{ rowId: string; pageId: string }> {
    const res = await this.http.post<{ rowId: string; pageId: string }>(
      `/databases/${databaseId}/rows`,
    );
    return res.data;
  }

  async listRows(
    databaseId: string,
    opts?: { cursor?: string; limit?: number },
  ): Promise<{ items: DatabaseRow[]; nextCursor: string | null }> {
    const params: Record<string, string | number> = {};
    if (opts?.cursor) params.cursor = opts.cursor;
    if (opts?.limit) params.limit = opts.limit;

    const res = await this.http.get<{
      items: DatabaseRow[];
      nextCursor: string | null;
    }>(`/databases/${databaseId}/rows`, { params });
    return res.data;
  }

  async deleteRow(rowId: string): Promise<void> {
    await this.http.delete(`/rows/${rowId}`);
  }

  async updateCell(
    rowId: string,
    propertyId: string,
    value: CellValue,
  ): Promise<void> {
    await this.http.patch(`/rows/${rowId}/cells/${propertyId}`, { value });
  }

  async updateRowPosition(rowId: string, position: number): Promise<void> {
    await this.http.patch(`/rows/${rowId}/position`, { position });
  }

  async addSelectOption(
    propertyId: string,
    data: { label: string; color?: string },
  ): Promise<SelectOption> {
    const res = await this.http.post<SelectOption>(
      `/properties/${propertyId}/select-options`,
      data,
    );
    return res.data;
  }

  async updateSelectOption(
    optionId: string,
    data: { label?: string; color?: string },
  ): Promise<SelectOption> {
    const res = await this.http.patch<SelectOption>(
      `/select-options/${optionId}`,
      data,
    );
    return res.data;
  }

  async deleteSelectOption(optionId: string): Promise<void> {
    await this.http.delete(`/select-options/${optionId}`);
  }
}
