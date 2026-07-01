import type { DatabaseProperty, CellValue } from "../types";
import { TitleCell } from "./cells/TitleCell";
import { TextCell } from "./cells/TextCell";
import { CheckboxCell } from "./cells/CheckboxCell";
import { SelectCell } from "./cells/SelectCell";
import { NumberCell } from "./cells/NumberCell";
import { useDatabase } from "../providers/database-provider";

interface Props {
  property: DatabaseProperty;
  pageId: string;
  value: CellValue;
  onChange: (value: CellValue) => void;
}

export function DatabaseTableCell({
  property,
  pageId,
  value,
  onChange,
}: Props) {
  const { addSelectOption, updateSelectOption, deleteSelectOption } =
    useDatabase();

  switch (property.type) {
    case "TITLE":
      return (
        <TitleCell
          value={(value?.value as string) || ""}
          pageId={pageId}
          onChange={(v) => onChange({ value: v })}
        />
      );
    case "TEXT":
      return (
        <TextCell
          value={(value?.value as string) || ""}
          onChange={(v) => onChange({ value: v })}
        />
      );
    case "CHECKBOX":
      return (
        <CheckboxCell
          checked={!!value?.checked}
          onChange={(v) => onChange({ checked: v })}
        />
      );
    case "SELECT":
      return (
        <SelectCell
          optionId={(value?.optionId as string) || null}
          options={property.selectOptions}
          onChange={(v) => onChange({ optionId: v })}
          onCreateOption={(label) => addSelectOption(property.id, label)}
          onUpdateOption={(id, data) =>
            updateSelectOption(property.id, id, data)
          }
          onDeleteOption={(id) => deleteSelectOption(property.id, id)}
        />
      );
    case "NUMBER":
      return (
        <NumberCell
          value={(value?.value as number) ?? null}
          onChange={(v) => onChange({ value: v })}
        />
      );
    default:
      return <div className="text-gray-400 text-sm">Non implémenté</div>;
  }
}
