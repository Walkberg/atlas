import { useState } from 'react';

export function TitleCell({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [val, setVal] = useState(value);
  return (
    <input
      type="text"
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={() => onChange(val)}
      className="w-full bg-transparent border-none outline-none font-medium"
      placeholder="Sans titre"
    />
  );
}
