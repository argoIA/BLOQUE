"use client";

import { useId, type InputHTMLAttributes, type Ref } from "react";
import { FieldMessage } from "@/components/FieldMessage";
import { Icon } from "@/components/Icon";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  success?: string;
  sign?: string;
  unit?: string;
  ref?: Ref<HTMLInputElement>;
};

const input =
  "h-15 w-full min-w-0 appearance-none rounded-sm bg-surface text-lg/[26px] text-content placeholder:text-content-muted focus-visible:outline-offset-2 disabled:border-line disabled:bg-surface-muted disabled:text-content-muted [&::-webkit-date-and-time-value]:text-left";
const starts = {
  none: { normal: "pl-4", error: "pl-[15px]" },
  short: { normal: "pl-9", error: "pl-[35px]" },
  long: { normal: "pl-12", error: "pl-[47px]" },
};

export function TextField({ label, hideLabel = false, hint, error, success, sign, unit, id, disabled, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? success ?? hint;
  const border = error
    ? "border-2 border-error"
    : "border border-line-strong enabled:hover:border-action";
  const start = starts[!sign ? "none" : sign.length > 1 ? "long" : "short"][error ? "error" : "normal"];
  const valid = Boolean(success) && !error;

  return (
    <div className="relative flex flex-col">
      <label
        htmlFor={inputId}
        className={hideLabel ? "sr-only" : `mb-2 text-[15px]/5 font-medium ${disabled ? "text-content-muted" : "text-content"}`}
      >
        {label}
        {unit && <span className="sr-only"> {unit}</span>}
      </label>
      <div className="relative">
        {sign && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-lg/[26px] text-content-muted"
          >
            {sign}
          </span>
        )}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          className={`${input} ${border} ${start} ${valid ? "pr-12" : "pr-4"}`}
          {...props}
        />
        {valid && (
          <Icon name="status-success" size={22} className="absolute top-[19px] right-4 text-success" />
        )}
      </div>
      <FieldMessage id={messageId} message={message} error={Boolean(error)} hidden={valid} />
    </div>
  );
}
