"use client";

import type { InputHTMLAttributes } from "react";
import { onlyNumbers } from "@/lib/onlyNumbers";

type CellFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "aria-label"> & {
  label: string;
  caption?: string;
  sign?: string;
  invalid?: boolean;
  align?: "start" | "end";
};

const input =
  "h-12 w-full min-w-0 appearance-none rounded-sm bg-surface text-lg/6 text-content tabular-nums focus-visible:outline-offset-2 lg:text-base/6";

export function CellField({ label, caption, sign, invalid = false, align = "start", ...props }: CellFieldProps) {
  const border = invalid ? "border-2 border-error" : "border border-line-strong hover:border-action";
  const start = !sign ? "pl-3" : sign.length > 1 ? "pl-10" : "pl-7";

  return (
    <div className="min-w-0">
      {caption && (
        <span aria-hidden className="mb-2 block text-[15px]/5 font-medium">
          {caption}
        </span>
      )}
      <div className="relative">
        {sign && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-lg/6 text-content-muted lg:text-base/6"
          >
            {sign}
          </span>
        )}
        <input
          ref={onlyNumbers}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-label={label}
          aria-invalid={invalid}
          className={`${input} ${border} ${start} pr-3 ${align === "end" ? "text-right" : ""}`}
          {...props}
        />
      </div>
    </div>
  );
}
