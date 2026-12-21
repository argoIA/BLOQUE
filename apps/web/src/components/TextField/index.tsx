"use client";

import { useId, type InputHTMLAttributes } from "react";
import { Icon } from "@/components/Icon";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  success?: string;
};

const input =
  "h-15 w-full rounded-sm bg-surface pr-12 text-lg/[26px] text-content placeholder:text-content-muted focus-visible:outline-offset-2 disabled:border-line disabled:bg-surface-muted disabled:text-content-muted";

export function TextField({ label, hint, error, success, id, disabled, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? success ?? hint;
  const border = error
    ? "border-2 border-error pl-[15px]"
    : "border border-line-strong pl-4 enabled:hover:border-action";
  const tone = error ? "text-error" : success ? "text-success" : "text-content-muted";
  const icon = error ? "alert-error" : success ? "status-success" : "alert-info";

  return (
    <div className="flex flex-col">
      <label
        htmlFor={inputId}
        className={`text-[15px]/5 font-medium ${disabled ? "text-content-muted" : "text-content"}`}
      >
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          className={`${input} ${border}`}
          {...props}
        />
        {success && !error && (
          <Icon name="status-success" size={22} className="absolute top-[19px] right-4 text-success" />
        )}
      </div>
      <p id={messageId} aria-live="polite" className={`mt-2 flex gap-2 text-sm/5 empty:hidden ${tone}`}>
        {message && (
          <>
            <Icon name={icon} size={18} className="mt-px shrink-0" />
            <span>{message}</span>
          </>
        )}
      </p>
    </div>
  );
}
