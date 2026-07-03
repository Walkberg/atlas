import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { useDatabasesApi } from "./databases-api-provider";
import type {
  Database,
  DatabaseProperty,
  DatabaseView,
  DatabaseRow,
  PropertyType,
  PropertyConfig,
  CellValue,
  DatabaseFilter,
  DatabaseSort,
  SelectOption,
} from "../types";
import { useDebouncedCallback } from "@/hooks/useDeboucedCallback";

interface DatabaseContextValue {
  database: Database | null;
  properties: DatabaseProperty[];
  views: DatabaseView[];
  rows: DatabaseRow[];
  activeView: DatabaseView | null;
  nextCursor: string | null;
  isLoading: boolean;
  error: string | null;

  refresh: () => Promise<void>;
  addProperty: (data: {
    name: string;
    type: PropertyType;
    config?: PropertyConfig;
  }) => Promise<void>;
  updateProperty: (
    id: string,
    data: { name?: string; type?: PropertyType; config?: PropertyConfig },
  ) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  updateActiveView: (data: {
    filters?: DatabaseFilter[];
    sorts?: DatabaseSort[];
    type?: DatabaseView["type"];
    config?: DatabaseView["config"];
  }) => Promise<void>;
  addRow: (initial?: { propertyId: string; value: CellValue }) => Promise<void>;
  loadMoreRows: () => Promise<void>;
  updateCell: (
    rowId: string,
    propertyId: string,
    value: CellValue,
  ) => Promise<void>;
  updateRowPosition: (rowId: string, position: number) => Promise<void>;
  /**
   * Atomically move a row: change its grouping-cell value (when moving across
   * columns) AND its position in a single state update. This is the DnD move
   * primitive — used so React commits the new DOM location synchronously and
   * we can suspend/resume dnd-kit's cleanup around it without races.
   */
  moveRow: (params: {
    rowId: string;
    position: number;
    propertyId?: string;
    value?: CellValue;
  }) => Promise<void>;
  updateDatabase: (data: {
    title?: string;
    icon?: string | null;
  }) => Promise<void>;

  addSelectOption: (
    propertyId: string,
    label: string,
    color?: string,
  ) => Promise<SelectOption>;
  updateSelectOption: (
    propertyId: string,
    optionId: string,
    data: { label?: string; color?: string },
  ) => Promise<void>;
  deleteSelectOption: (propertyId: string, optionId: string) => Promise<void>;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export function DatabaseProvider({
  databaseId,
  view,
  onViewChange,
  children,
}: {
  databaseId: string;
  view?: DatabaseView | null;
  onViewChange?: (view: DatabaseView) => Promise<void> | void;
  children: ReactNode;
}) {
  const api = useDatabasesApi();
  const [database, setDatabase] = useState<Database | null>(null);
  const [properties, setProperties] = useState<DatabaseProperty[]>([]);
  const [views, setViews] = useState<DatabaseView[]>([]);
  const [rows, setRows] = useState<DatabaseRow[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeView = view ?? views[0] ?? null;

  const getComparableValue = useCallback(
    (row: DatabaseRow, propertyId: string) => {
      const property = properties.find((prop) => prop.id === propertyId);
      if (!property) return "";

      const cell = row.cells[propertyId] ?? {};
      if (property.type === "TITLE") {
        return (cell.value as string | undefined) || row.page.title || "";
      }
      if (property.type === "CHECKBOX") {
        return Boolean(cell.checked);
      }
      if (property.type === "NUMBER") {
        return typeof cell.value === "number"
          ? cell.value
          : Number(cell.value ?? 0);
      }
      if (property.type === "SELECT") {
        const optionId = cell.optionId as string | undefined;
        return (
          property.selectOptions.find((option) => option.id === optionId)
            ?.label ?? ""
        );
      }
      return String(cell.value ?? "");
    },
    [properties],
  );

  const displayedRows = useMemo(() => {
    const filters = activeView?.filters ?? [];
    const sorts = activeView?.sorts ?? [];

    const filtered = rows.filter((row) =>
      filters.every((filter) => {
        const value = getComparableValue(row, filter.propertyId);
        const normalizedValue = String(value).toLocaleLowerCase();
        const normalizedFilter = String(filter.value ?? "").toLocaleLowerCase();
        const isEmpty =
          value === null ||
          value === undefined ||
          normalizedValue.trim() === "";

        if (filter.operator === "isEmpty") return isEmpty;
        if (filter.operator === "isNotEmpty") return !isEmpty;
        if (filter.operator === "equals")
          return normalizedValue === normalizedFilter;
        if (filter.operator === "notEquals")
          return normalizedValue !== normalizedFilter;
        if (filter.operator === "contains")
          return normalizedValue.includes(normalizedFilter);
        if (filter.operator === "isAnyOf") {
          const ids = Array.isArray(filter.value)
            ? (filter.value as string[])
            : [String(filter.value ?? "")];
          const cellOptId = (
            row.cells[filter.propertyId] as
              | { optionId?: string | null }
              | undefined
          )?.optionId;
          return ids.includes(cellOptId ?? "");
        }
        return true;
      }),
    );

    return [...filtered].sort((a, b) => {
      for (const sort of sorts) {
        const left = getComparableValue(a, sort.propertyId);
        const right = getComparableValue(b, sort.propertyId);
        const modifier = sort.direction === "asc" ? 1 : -1;

        if (typeof left === "number" && typeof right === "number") {
          if (left !== right) return (left - right) * modifier;
          continue;
        }

        const comparison = String(left).localeCompare(
          String(right),
          undefined,
          {
            numeric: true,
            sensitivity: "base",
          },
        );
        if (comparison !== 0) return comparison * modifier;
      }
      return a.position - b.position;
    });
  }, [activeView?.filters, activeView?.sorts, getComparableValue, rows]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getById(databaseId);
      setDatabase(data.database);
      setProperties(data.properties);
      setViews(data.views);
      setRows(data.rows.items);
      setNextCursor(data.rows.nextCursor);
    } catch {
      setError("Failed to load database");
    } finally {
      setIsLoading(false);
    }
  }, [api, databaseId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addProperty = async (data: {
    name: string;
    type: PropertyType;
    config?: PropertyConfig;
  }) => {
    const prop = await api.addProperty(databaseId, data);
    setProperties((prev) => [...prev, prop]);
  };

  const updateProperty = async (
    id: string,
    data: { name?: string; type?: PropertyType; config?: PropertyConfig },
  ) => {
    const prop = await api.updateProperty(id, data);
    setProperties((prev) => prev.map((p) => (p.id === id ? prop : p)));
  };

  const deleteProperty = async (id: string) => {
    await api.deleteProperty(id);
    setProperties((prev) => prev.filter((p) => p.id !== id));
  };

  const updateActiveView = async (data: {
    filters?: DatabaseFilter[];
    sorts?: DatabaseSort[];
    type?: DatabaseView["type"];
    config?: DatabaseView["config"];
  }) => {
    if (!activeView) return;

    const updatedView: DatabaseView = {
      ...activeView,
      filters: data.filters ?? activeView.filters,
      sorts: data.sorts ?? activeView.sorts,
      type: data.type ?? activeView.type,
      config: data.config ?? activeView.config,
    };

    if (view && onViewChange) {
      await onViewChange(updatedView);
      return;
    }

    setViews((prev) =>
      prev.map((item) => (item.id === activeView.id ? updatedView : item)),
    );

    try {
      await api.updateView(activeView.id, {
        filters: data.filters,
        sorts: data.sorts,
        ...(data.type !== undefined && { type: data.type }),
        ...(data.config !== undefined && { config: data.config }),
      });
    } catch (err) {
      refresh();
      throw err;
    }
  };

  const addRow = async (initial?: { propertyId: string; value: CellValue }) => {
    const { rowId, pageId } = await api.createRow(databaseId);
    const initialCells = initial ? { [initial.propertyId]: initial.value } : {};
    const newRow: DatabaseRow = {
      id: rowId,
      pageId: pageId,
      position: (rows[rows.length - 1]?.position ?? 0) + 1,
      page: { id: pageId, title: "", icon: null },
      cells: initialCells,
    };
    setRows((prev) => [...prev, newRow]);
    if (initial) {
      try {
        await api.updateCell(rowId, initial.propertyId, initial.value);
      } catch {
        refresh();
      }
    }
  };

  const loadMoreRows = async () => {
    if (!nextCursor || isLoading) return;
    setIsLoading(true);
    try {
      const res = await api.listRows(databaseId, { cursor: nextCursor });
      setRows((prev) => [...prev, ...res.items]);
      setNextCursor(res.nextCursor);
    } finally {
      setIsLoading(false);
    }
  };

  const updateCell = async (
    rowId: string,
    propertyId: string,
    value: CellValue,
  ) => {
    // Optimistic update
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? { ...row, cells: { ...row.cells, [propertyId]: value } }
          : row,
      ),
    );
    try {
      await api.updateCell(rowId, propertyId, value);
    } catch (err) {
      // Revert if error (simple implementation: refresh)
      refresh();
      throw err;
    }
  };

  const updateRowPosition = async (rowId: string, position: number) => {
    // Optimistic update
    setRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, position } : row)),
    );
    try {
      await api.updateRowPosition(rowId, position);
    } catch (err) {
      refresh();
      throw err;
    }
  };

  const moveRow = async ({
    rowId,
    position,
    propertyId,
    value,
  }: {
    rowId: string;
    position: number;
    propertyId?: string;
    value?: CellValue;
  }) => {
    // Single synchronous state update covering BOTH the column change and the
    // new position. This is important for dnd-kit: it lets us flush React's
    // commit once and resume dnd-kit cleanup without fighting over the DOM.
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const nextCells =
          propertyId !== undefined && value !== undefined
            ? { ...row.cells, [propertyId]: value }
            : row.cells;
        return { ...row, position, cells: nextCells };
      }),
    );

    try {
      if (propertyId !== undefined && value !== undefined) {
        await api.updateCell(rowId, propertyId, value);
      }
      await api.updateRowPosition(rowId, position);
    } catch (err) {
      refresh();
      throw err;
    }
  };

  const debouncedUpdateDatabase = useDebouncedCallback(
    async (data: { title?: string; icon?: string | null }) => {
      if (!database) return;

      await api.updateDatabase(database.id, data);
    },
    500,
  );

  const updateDatabase = async (data: {
    title?: string;
    icon?: string | null;
  }) => {
    if (!database) return;
    debouncedUpdateDatabase({ ...data });
    setDatabase(() => ({ ...database, ...data }));
  };

  const addSelectOption = async (
    propertyId: string,
    label: string,
    color?: string,
  ): Promise<SelectOption> => {
    const option = await api.addSelectOption(propertyId, { label, color });
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? { ...p, selectOptions: [...p.selectOptions, option] }
          : p,
      ),
    );
    return option;
  };

  const updateSelectOption = async (
    propertyId: string,
    optionId: string,
    data: { label?: string; color?: string },
  ): Promise<void> => {
    const updated = await api.updateSelectOption(optionId, data);
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              selectOptions: p.selectOptions.map((o) =>
                o.id === optionId ? updated : o,
              ),
            }
          : p,
      ),
    );
  };

  const deleteSelectOption = async (
    propertyId: string,
    optionId: string,
  ): Promise<void> => {
    await api.deleteSelectOption(optionId);
    // Remove from property
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              selectOptions: p.selectOptions.filter((o) => o.id !== optionId),
            }
          : p,
      ),
    );
    // Nullify cells referencing this option
    setRows((prev) =>
      prev.map((row) => {
        const cell = row.cells[propertyId] as
          | { optionId?: string | null }
          | undefined;
        if (cell?.optionId === optionId) {
          return {
            ...row,
            cells: { ...row.cells, [propertyId]: { optionId: null } },
          };
        }
        return row;
      }),
    );
  };

  return (
    <DatabaseContext.Provider
      value={{
        database,
        properties,
        views,
        rows: displayedRows,
        activeView,
        nextCursor,
        isLoading,
        error,
        refresh,
        addProperty,
        updateProperty,
        deleteProperty,
        updateActiveView,
        addRow,
        loadMoreRows,
        updateCell,
        updateRowPosition,
        moveRow,
        updateDatabase,
        addSelectOption,
        updateSelectOption,
        deleteSelectOption,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) throw new Error("useDatabase must be used inside DatabaseProvider");
  return ctx;
}
