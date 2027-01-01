"use client";

import { useId } from "react";
import { FieldMessage } from "@/components/FieldMessage";
import { IconButton } from "@/components/IconButton";

type QuantityFieldProps = {
  label: string;
  value: string;
  error?: string;
  max?: number;
  onChange: (value: string) => void;
};

const step =
  "border border-line-strong bg-surface disabled:cursor-default disabled:border-line disabled:text-content-disabled";

export function QuantityField({ label, value, error, max = 1_000_000, onChange }: QuantityFieldProps) {
  const id = useId();
  const amount = Number(value);
  const border = error ? "border-2 border-error" : "border border-line-strong hover:border-action";

  return (
    <div>
      <div role="group" aria-label={label} className="flex gap-2">
        <IconButton
          icon="minus"
          label={`Uno menos. ${label}`}
          disabled={amount <= 1}
          onClick={() => onChange(String(amount - 1))}
          className={step}
        />
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id : undefined}
          maxLength={7}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
          className={`h-12 w-20 min-w-0 rounded-sm bg-surface text-center text-lg/6 font-semibold tabular-nums focus-visible:outline-offset-2 ${border}`}
        />
        <IconButton
          icon="plus"
          label={`Uno más. ${label}`}
          disabled={amount >= max}
          onClick={() => onChange(String(amount + 1))}
          className={step}
        />
      </div>
      <FieldMessage id={id} message={error} error />
    </div>
  );
}
