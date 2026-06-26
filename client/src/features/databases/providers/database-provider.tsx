import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { useDatabasesApi } from './databases-api-provider';
import type {
  Database,
  DatabaseProperty,
  DatabaseView,
  DatabaseRow,
  PropertyType,
  PropertyConfig,
  CellValue,
} from '../types';

interface DatabaseContextValue {
  database: Database | null;
  properties: DatabaseProperty[];
  views: DatabaseView[];
  rows: DatabaseRow[];
  nextCursor: string | null;
  isLoading: boolean;
  error: string | null;
  
  refresh: () => Promise<void>;
  addProperty: (data: { name: string; type: PropertyType; config?: PropertyConfig }) => Promise<void>;
  updateProperty: (id: string, data: { name?: string; type?: PropertyType; config?: PropertyConfig }) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  addRow: () => Promise<void>;
  loadMoreRows: () => Promise<void>;
  updateCell: (rowId: string, propertyId: string, value: CellValue) => Promise<void>;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export function DatabaseProvider({
  databaseId,
  children,
}: {
  databaseId: string;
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

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getById(databaseId);
      setDatabase({
        id: data.id,
        userId: data.userId,
        title: data.title,
        icon: data.icon,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      });
      setProperties(data.properties);
      setViews(data.views);
      setRows(data.rows.items);
      setNextCursor(data.rows.nextCursor);
    } catch {
      setError('Failed to load database');
    } finally {
      setIsLoading(false);
    }
  }, [api, databaseId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addProperty = async (data: { name: string; type: PropertyType; config?: PropertyConfig }) => {
    const prop = await api.addProperty(databaseId, data);
    setProperties((prev) => [...prev, prop]);
  };

  const updateProperty = async (id: string, data: { name?: string; type?: PropertyType; config?: PropertyConfig }) => {
    const prop = await api.updateProperty(id, data);
    setProperties((prev) => prev.map((p) => (p.id === id ? prop : p)));
  };

  const deleteProperty = async (id: string) => {
    await api.deleteProperty(id);
    setProperties((prev) => prev.filter((p) => p.id !== id));
  };

  const addRow = async () => {
    const { rowId, pageId } = await api.createRow(databaseId);
    // Optimistically add an empty row, or re-fetch. Easiest is to refresh or insert manually.
    // We'll insert an optimistic row.
    const newRow: DatabaseRow = {
      id: rowId,
      pageId: pageId,
      position: (rows[rows.length - 1]?.position ?? 0) + 1,
      page: { id: pageId, title: '', icon: null },
      cells: {},
    };
    setRows((prev) => [...prev, newRow]);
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

  const updateCell = async (rowId: string, propertyId: string, value: CellValue) => {
    // Optimistic update
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? { ...row, cells: { ...row.cells, [propertyId]: value } }
          : row
      )
    );
    try {
      await api.updateCell(rowId, propertyId, value);
    } catch (err) {
      // Revert if error (simple implementation: refresh)
      refresh();
      throw err;
    }
  };

  return (
    <DatabaseContext.Provider
      value={{
        database,
        properties,
        views,
        rows,
        nextCursor,
        isLoading,
        error,
        refresh,
        addProperty,
        updateProperty,
        deleteProperty,
        addRow,
        loadMoreRows,
        updateCell,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) throw new Error('useDatabase must be used inside DatabaseProvider');
  return ctx;
}
