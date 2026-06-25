import { useState } from 'react';

export function NumberCell({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const [val, setVal] = useState(value === null ? '' : value.toString());

  const handleBlur = () => {
    const num = parseFloat(val);
    if (isNaN(num)) {
      onChange(null);
      setVal('');
    } else {
      onChange(num);
      setVal(num.toString());
    }
  };

  return (
    <input
      type="number"
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={handleBlur}
      className="w-full bg-transparent border-none outline-none text-right"
      placeholder="123"
    />
  );
}
