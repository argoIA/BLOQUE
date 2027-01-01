"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";
import styles from "./switchGroup.module.css";

export type SwitchOption<Value extends string> = { value: Value; label: string; hint?: string; icon?: IconName };

type SwitchGroupProps<Value extends string> = {
  label: string;
  isLabelHidden?: boolean;
  options: SwitchOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

const row = "flex flex-wrap gap-1";
const cellOf = (icon?: IconName) =>
  `flex h-11 items-center justify-center rounded-sm text-base/[22px] font-medium ${icon ? "w-11" : "px-3.5"}`;

export function SwitchGroup<Value extends string>(props: SwitchGroupProps<Value>) {
  const { label, isLabelHidden = false, options, value, onChange } = props;
  const buttons = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<string | null>(null);

  useLayoutEffect(() => {
    const inside = buttons.current;
    const chosen = inside?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!inside || !chosen) return;
    const observer = new ResizeObserver(() => {
      if (chosen.offsetWidth === 0) return;
      const { offsetTop: top, offsetLeft: left, offsetWidth: width, offsetHeight: height } = chosen;
      const right = inside.offsetWidth - left - width;
      const bottom = inside.offsetHeight - top - height;
      setPlace(`inset(${top}px ${right}px ${bottom}px ${left}px round 4px)`);
    });
    observer.observe(inside);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div>
      {!isLabelHidden && (
        <p aria-hidden className="mb-2 text-[15px]/5 font-medium">
          {label}:
        </p>
      )}
      <div role="group" aria-label={label} className="inline-flex max-w-full rounded-sm bg-surface-subtle p-1.5">
        <div className="relative">
          <div ref={buttons} className={row}>
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-label={option.icon && option.label}
                aria-pressed={option.value === value}
                title={option.hint}
                onClick={() => onChange(option.value)}
                className={`cursor-pointer hover:bg-content/8 focus-visible:outline-offset-2 ${cellOf(option.icon)} ${styles.option} ${place ? "" : styles.still}`}
              >
                {option.icon ? <Icon name={option.icon} /> : option.label}
              </button>
            ))}
          </div>
          {place && (
            <div
              aria-hidden
              style={{ clipPath: place }}
              className={`pointer-events-none absolute inset-0 bg-action text-on-action ${row} ${styles.mark}`}
            >
              {options.map((option) => (
                <span key={option.value} className={cellOf(option.icon)}>
                  {option.icon ? <Icon name={option.icon} /> : option.label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
