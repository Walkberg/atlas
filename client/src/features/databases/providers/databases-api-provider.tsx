import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { HttpDatabasesApi } from '../api/databases-api.http';
import type { DatabasesApi } from '../api/databases-api.interface';

const DatabasesApiContext = createContext<DatabasesApi | null>(null);

export function DatabasesApiProvider({ children }: { children: ReactNode }) {
  const api = useMemo(() => new HttpDatabasesApi(), []);
  return (
    <DatabasesApiContext.Provider value={api}>
      {children}
    </DatabasesApiContext.Provider>
  );
}

export function useDatabasesApi(): DatabasesApi {
  const ctx = useContext(DatabasesApiContext);
  if (!ctx) throw new Error('useDatabasesApi must be used inside DatabasesApiProvider');
  return ctx;
}
