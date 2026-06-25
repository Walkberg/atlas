import { useEffect, useState } from 'react';
import { DatabaseProvider } from '../providers/database-provider';
import { DatabaseTable } from './DatabaseTable';
import { useDatabasesApi } from '../providers/databases-api-provider';
import type { Block } from '../../blocks/types';
import { usePageBlocks } from '../../blocks/providers/page-blocks-provider';

interface Props {
  block: Block;
}

export function DatabaseBlock({ block }: Props) {
  const [databaseId, setDatabaseId] = useState<string | null>(null);
  const api = useDatabasesApi();
  const { updateBlockContent } = usePageBlocks();

  useEffect(() => {
    let parsedContent: { databaseId?: string } = {};
    try {
      if (block.content) {
        parsedContent = JSON.parse(block.content);
      }
    } catch {
      // ignore
    }

    if (parsedContent.databaseId) {
      setDatabaseId(parsedContent.databaseId);
    } else {
      // Auto-create database if not exists
      api.create({ title: 'Nouvelle Database' }).then((res) => {
        updateBlockContent(block.id, JSON.stringify({ databaseId: res.id }));
        setDatabaseId(res.id);
      });
    }
  }, [block.content, block.id, api, updateBlockContent]);

  if (!databaseId) {
    return <div className="p-4 text-muted-foreground animate-pulse">Création de la base de données...</div>;
  }

  return (
    <div className="my-6">
      <DatabaseProvider databaseId={databaseId}>
        <DatabaseTable />
      </DatabaseProvider>
    </div>
  );
}
