import { createContext, useContext, useMemo, type ReactNode } from "react";
import { HttpBlocksApi } from "../api/blocks-api.http";
import type { BlocksApi } from "../api/blocks-api.interface";

const BlocksApiContext = createContext<BlocksApi | null>(null);

export function BlocksApiProvider({ children }: { children: ReactNode }) {
  const blocksApi = useMemo(() => new HttpBlocksApi(), []);
  return (
    <BlocksApiContext.Provider value={blocksApi}>
      {children}
    </BlocksApiContext.Provider>
  );
}

export function useBlocksApi(): BlocksApi {
  const ctx = useContext(BlocksApiContext);
  if (!ctx)
    throw new Error("useBlocksApi must be used inside BlocksApiProvider");
  return ctx;
}
