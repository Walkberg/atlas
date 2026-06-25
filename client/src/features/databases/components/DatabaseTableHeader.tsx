import { useDatabase } from "../providers/database-provider";

export function DatabaseTableHeader() {
  const { properties, addProperty } = useDatabase();

  const handleAddProp = () => {
    const name = prompt("Nom de la propriété ?") || "Nouvelle propriété";
    addProperty({ name, type: 'TEXT' });
  };

  return (
    <thead>
      <tr className="border-b bg-muted/30">
        {properties.map((prop) => (
          <th
            key={prop.id}
            className="p-2 text-left text-sm font-semibold text-muted-foreground border-r font-mono min-w-[150px]"
          >
            {prop.name}
          </th>
        ))}
        <th className="p-2 text-left w-10">
          <button
            onClick={handleAddProp}
            className="p-1 rounded hover:bg-muted text-muted-foreground transition"
            title="Ajouter une propriété"
          >
            +
          </button>
        </th>
      </tr>
    </thead>
  );
}
