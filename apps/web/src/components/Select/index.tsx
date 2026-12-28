import type { SelectHTMLAttributes } from "react";

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "aria-label"> & {
  label: string;
  options: Record<string, string>;
};

export function Select({ label, options, className = "", ...props }: SelectProps) {
  return (
    <select
      aria-label={label}
      className={`h-12 rounded-sm border border-line-strong bg-surface px-3 text-base/[22px] text-content hover:border-action focus-visible:outline-offset-2 ${className}`}
      {...props}
    >
      {Object.entries(options).map(([value, name]) => (
        <option key={value} value={value}>
          {name}
        </option>
      ))}
    </select>
  );
}
