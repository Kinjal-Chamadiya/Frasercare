import { Search } from "lucide-react";

interface SearchFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchField({
  id,
  label,
  value,
  onChange,
  placeholder = "Search patients, prescriptions, drugs...",
}: SearchFieldProps) {
  return (
    <div className="fc-search">
      <Search size={16} aria-hidden="true" />
      <label className="fc-sr" htmlFor={id}>
        {label}
      </label>
      <input id={id} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
