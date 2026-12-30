"use client";

import { useId, type SelectHTMLAttributes } from "react";
import { FieldMessage } from "@/components/FieldMessage";

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label: string;
  hideLabel?: boolean;
  options: { value: string; name: string }[];
  placeholder?: string;
  error?: string;
};

export function SelectField({ label, hideLabel = false, options, placeholder, error, value, ...props }: SelectFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const border = error ? "border-2 border-error px-[15px]" : "border border-line-strong px-4 hover:border-action";

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-2 text-[15px]/5 font-medium"}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? messageId : undefined}
        className={`h-15 w-full min-w-0 rounded-sm bg-surface text-lg/[26px] text-ellipsis focus-visible:outline-offset-2 ${value === "" ? "text-content-muted" : "text-content"} ${border}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-content">
            {option.name}
          </option>
        ))}
      </select>
      <FieldMessage id={messageId} message={error} error />
    </div>
  );
}
