"use client";

import { useId } from "react";
import { FieldMessage } from "@/components/FieldMessage";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";
import styles from "./optionGroup.module.css";

export type Option<Value extends string> = { value: Value; label: string; icon?: IconName };

type OptionGroupProps<Value extends string> = {
  legend: string;
  legendHidden?: boolean;
  options: Option<Value>[];
  value: Value | undefined;
  onChange: (value: Value) => void;
  layout?: "even" | "pairs";
  error?: string;
};

const layouts = { even: "flex-1", pairs: "flex-[1_1_40%]" };

export function OptionGroup<Value extends string>({
  legend,
  legendHidden = false,
  options,
  value,
  onChange,
  layout = "even",
  error,
}: OptionGroupProps<Value>) {
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <fieldset data-invalid={error ? "" : undefined} aria-describedby={error ? messageId : undefined} className="relative min-w-0">
      <legend className={legendHidden ? "sr-only" : "mb-2 text-[15px]/5 font-medium"}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className={`relative block ${layouts[layout]}`}>
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className={`absolute inset-0 size-full cursor-pointer opacity-0 ${styles.input}`}
            />
            <span
              className={`flex min-h-12 items-center justify-center gap-1 rounded-sm p-1 text-center text-base/5 font-medium ${styles.option}`}
            >
              {option.icon && <Icon name={option.icon} size={18} className="shrink-0" />}
              <span className={`min-w-0 ${option.icon ? "text-left" : ""}`}>{option.label}</span>
              <span
                className={`absolute top-0 right-0 size-3.5 items-center justify-center rounded-tr-sm rounded-bl-sm bg-action text-on-action ${styles.check}`}
              >
                <Icon name="check" size={10} />
              </span>
            </span>
          </label>
        ))}
      </div>
      <FieldMessage id={messageId} message={error} error />
    </fieldset>
  );
}
