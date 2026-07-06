import { useState } from 'react';
import type { PropertyType } from '../types';
import { useDatabase } from '../providers/database-provider';
import { PropertyMenu, PROPERTY_TYPES } from './PropertyMenu';

export function DatabaseTableHeader({ showHandleColumn = true }: { showHandleColumn?: boolean }) {
  const { properties, addProperty, updateProperty, deleteProperty } = useDatabase();
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [editingPropId, setEditingPropId] = useState<string | null>(null);

  const handleAddProp = (name: string, type: PropertyType) => {
    addProperty({ name, type });
  };

  const handleUpdateProp = (id: string, name: string, type: PropertyType) => {
    updateProperty(id, { name, type });
  };

  return (
    <thead>
      <tr className="border-b bg-muted/30">
        {showHandleColumn && <th className="w-8 border-r" />}
        {properties.map((prop) => {
          const pt = PROPERTY_TYPES.find((p) => p.value === prop.type);
          const Icon = pt?.icon;

          return (
            <th
              key={prop.id}
              className="text-left text-sm font-semibold text-muted-foreground border-r font-mono min-w-[150px] relative hover:bg-muted/50 transition-colors"
            >
              <PropertyMenu
                mode="edit"
                initialName={prop.name}
                initialType={prop.type as PropertyType}
                isOpen={editingPropId === prop.id}
                onOpenChange={(open) => setEditingPropId(open ? prop.id : null)}
                onSave={(name, type) => handleUpdateProp(prop.id, name, type)}
                onDelete={prop.type === 'TITLE' ? undefined : () => deleteProperty(prop.id)}
                trigger={
                  <div className="flex items-center gap-2 w-full h-full p-2 cursor-pointer select-none">
                    {Icon && <Icon className="w-4 h-4 opacity-50 shrink-0" />}
                    <span className="truncate">{prop.name}</span>
                  </div>
                }
              />
            </th>
          );
        })}
        <th className="p-2 text-left w-10">
          <PropertyMenu
            mode="create"
            isOpen={creatorOpen}
            onOpenChange={setCreatorOpen}
            onSave={handleAddProp}
            trigger={
              <button
                className="p-1 rounded hover:bg-muted text-muted-foreground transition w-full h-full text-center flex items-center justify-center"
                title="Ajouter une propriété"
              >
                +
              </button>
            }
          />
        </th>
      </tr>
    </thead>
  );
}
