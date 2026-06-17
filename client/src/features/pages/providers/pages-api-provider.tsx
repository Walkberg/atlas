import { createContext, useContext, useMemo, type ReactNode } from "react";
import { HttpPagesApi } from "../api/pages-api.http";
import type { PagesApi } from "../api/pages-api.interface";

const PagesApiContext = createContext<PagesApi | null>(null);

export function PagesApiProvider({ children }: { children: ReactNode }) {
  const pagesApi = useMemo(() => new HttpPagesApi(), []);
  return (
    <PagesApiContext.Provider value={pagesApi}>
      {children}
    </PagesApiContext.Provider>
  );
}

export function usePagesApi(): PagesApi {
  const ctx = useContext(PagesApiContext);
  if (!ctx) throw new Error("usePagesApi must be used inside PagesApiProvider");
  return ctx;
}
