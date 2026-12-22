"use client";

import { useId, useState, type ChangeEvent, type SyntheticEvent } from "react";
import { Icon } from "@/components/Icon";

type OtpInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  hint?: string;
  error?: string;
  busy?: boolean;
  disabled?: boolean;
  length?: number;
};

const cell = "flex h-17 items-center justify-center rounded-sm text-3xl/none font-semibold tabular-nums";

const errorFocus =
  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-focus";

function cellLook({ error, muted, active }: { error: boolean; muted: boolean; active: boolean }) {
  if (muted) return "border border-line bg-surface-muted text-content-muted";
  if (error) return "border-2 border-error text-content";
  if (active) return "border-2 border-action text-content";
  return "border border-line-strong text-content";
}

export function OtpInput({
  label,
  value,
  onChange,
  onComplete,
  hint,
  error,
  busy = false,
  disabled = false,
  length = 6,
}: OtpInputProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const muted = busy || disabled;
  const active = focused && !muted && !error ? Math.min(value.length, length - 1) : -1;
  const describedBy = [hint && `${id}-hint`, `${id}-message`].filter(Boolean).join(" ");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (busy) return;
    const typed = event.target.value.replace(/\D/g, "");
    const digits = typed.length >= length * 2 ? typed.slice(-length) : typed.slice(0, length);
    if (digits === value) return;
    onChange(digits);
    if (digits.length === length) onComplete?.(digits);
  }

  function keepCaretAtEnd(event: SyntheticEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const end = input.value.length;
    if (input.selectionStart !== end || input.selectionEnd !== end) input.setSelectionRange(end, end);
  }

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className={`text-[15px]/5 font-medium ${disabled ? "text-content-muted" : ""}`}>
        {label}
      </label>
      <div className={`relative mt-2 rounded-sm ${error ? errorFocus : ""}`}>
        <div aria-hidden className="grid grid-cols-6 gap-2">
          {Array.from({ length }, (_, index) => (
            <div key={index} className={`${cell} ${cellLook({ error: Boolean(error), muted, active: index === active })}`}>
              {value[index] ?? (index === active && <span className="otp-caret h-[30px] w-0.5 bg-action" />)}
            </div>
          ))}
        </div>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={value}
          readOnly={busy}
          disabled={disabled}
          aria-busy={busy || undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          onChange={handleChange}
          onSelect={keepCaretAtEnd}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="otp-input absolute inset-0 size-full"
        />
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-sm/5 text-content-muted">
          {hint}
        </p>
      )}
      <p id={`${id}-message`} aria-live="polite" className="mt-2 flex gap-2 text-sm/5 text-error empty:hidden">
        {error && (
          <>
            <Icon name="alert-error" size={18} className="mt-px shrink-0" />
            <span>{error}</span>
          </>
        )}
      </p>
    </div>
  );
}
