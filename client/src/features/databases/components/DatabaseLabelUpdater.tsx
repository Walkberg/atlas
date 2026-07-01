import { useDatabase } from "../providers/database-provider";
import { Input } from "@/components/ui/input";

export const DatabaseLabelUpdater = () => {
  const { updateDatabase, database } = useDatabase();

  return (
    <Input
      value={database?.title ?? ""}
      onChange={(e) => {
        updateDatabase({ title: e.target.value });
      }}
    />
  );
};
