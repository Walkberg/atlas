import { useCallback, useEffect, useMemo, useState } from "react";
import { Database, Link2, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatabaseProvider } from "../providers/database-provider";
import { DatabaseTable } from "./DatabaseTable";
import { DatabaseBoard } from "./DatabaseBoard";
import { useDatabasesApi } from "../providers/databases-api-provider";
import type { Block } from "../../blocks/types";
import { usePageBlocks } from "../../blocks/providers/page-blocks-provider";
import type { Database as DatabaseSummary, DatabaseView } from "../types";

interface Props {
  block: Block;
}

interface DatabaseBlockContent {
  databaseId?: string;
  view?: DatabaseView;
}

function createLocalView(databaseId: string): DatabaseView {
  return {
    id: `block-view-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
    databaseId,
    name: "Vue locale",
    type: "TABLE",
    filters: [],
    sorts: [],
    visibleProperties: [],
    config: {},
  };
}

function parseContent(content: string): DatabaseBlockContent {
  try {
    return content ? JSON.parse(content) : {};
  } catch {
    return {};
  }
}

export function DatabaseBlock({ block }: Props) {
  const content = useMemo(() => parseContent(block.content), [block.content]);
  const [databases, setDatabases] = useState<DatabaseSummary[]>([]);
  const [isLoadingDatabases, setIsLoadingDatabases] = useState(false);
  const [search, setSearch] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const api = useDatabasesApi();
  const { updateBlockContent } = usePageBlocks();

  useEffect(() => {
    if (content.databaseId) return;

    setIsLoadingDatabases(true);
    api
      .list()
      .then(setDatabases)
      .catch(() => setDatabases([]))
      .finally(() => setIsLoadingDatabases(false));
  }, [api, content.databaseId]);

  const attachDatabase = useCallback(
    async (databaseId: string) => {
      await updateBlockContent(
        block.id,
        JSON.stringify({ databaseId, view: createLocalView(databaseId) }),
      );
    },
    [block.id, updateBlockContent],
  );

  const createDatabase = useCallback(async () => {
    setIsCreating(true);
    try {
      const res = await api.create({ title: "Nouvelle Database" });
      await attachDatabase(res.id);
    } finally {
      setIsCreating(false);
    }
  }, [api, attachDatabase]);

  const updateLocalView = useCallback(
    async (view: DatabaseView) => {
      if (!content.databaseId) return;

      await updateBlockContent(
        block.id,
        JSON.stringify({ ...content, databaseId: content.databaseId, view }),
      );
    },
    [block.id, content, updateBlockContent],
  );

  if (!content.databaseId) {
    const filteredDatabases = databases.filter((database) =>
      database.title.toLowerCase().includes(search.toLowerCase()),
    );

    return (
      <div className="my-6 rounded-md border bg-background p-3 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Database className="size-4 text-muted-foreground" />
          Ajouter une base de donnees
        </div>

        <Button onClick={createDatabase} disabled={isCreating} size="sm">
          <Plus className="size-4" />
          {isCreating ? "Creation..." : "Nouvelle base"}
        </Button>

        <div className="mt-3 border-t pt-3">
          <label className="relative block">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher une base existante"
              className="h-8 w-full rounded-md border bg-background pl-8 pr-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </label>

          <div className="mt-2 max-h-52 overflow-y-auto rounded-md border">
            {isLoadingDatabases ? (
              <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                Chargement...
              </div>
            ) : filteredDatabases.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                Aucune base disponible.
              </div>
            ) : (
              filteredDatabases.map((database) => (
                <button
                  key={database.id}
                  onClick={() => attachDatabase(database.id)}
                  className="flex w-full items-center gap-2 border-b px-3 py-2 text-left text-sm last:border-b-0 hover:bg-muted"
                >
                  <Link2 className="size-4 text-muted-foreground" />
                  <span className="truncate">
                    {database.title || "Sans titre"}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-6">
      <DatabaseProvider
        databaseId={content.databaseId}
        view={content.view}
        onViewChange={updateLocalView}
      >
        {content.view?.type === "BOARD" ? <DatabaseBoard /> : <DatabaseTable />}
      </DatabaseProvider>
    </div>
  );
}
