import type { SelectOption } from '../../types';

export function SelectCell({
  optionId,
  options,
  onChange,
}: {
  optionId: string | null;
  options: SelectOption[];
  onChange: (v: string | null) => void;
}) {
  const selected = options.find((o) => o.id === optionId);

  return (
    <select
      value={optionId || ''}
      onChange={(e) => onChange(e.target.value || null)}
      className="w-full bg-transparent border-none outline-none text-sm"
      style={{ color: selected?.color || 'inherit' }}
    >
      <option value="">Vide</option>
      {options.map((opt) => (
        <option key={opt.id} value={opt.id}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
