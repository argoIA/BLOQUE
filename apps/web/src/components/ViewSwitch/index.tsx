import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";
import styles from "./viewSwitch.module.css";

export type View<Value extends string> = { value: Value; label: string; hint: string; icon: IconName };

type ViewSwitchProps<Value extends string> = {
  label: string;
  views: View<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

const cell = "flex size-11 items-center justify-center rounded-sm";

export function ViewSwitch<Value extends string>({ label, views, value, onChange }: ViewSwitchProps<Value>) {
  const current = views.findIndex((view) => view.value === value);
  const position = { "--before": current, "--after": views.length - 1 - current } as CSSProperties;

  return (
    <div role="group" aria-label={label} className="inline-flex self-start rounded-sm bg-surface-subtle p-1.5">
      <div className="relative flex gap-1">
        {views.map((view) => (
          <button
            key={view.value}
            type="button"
            aria-label={view.label}
            aria-pressed={view.value === value}
            title={view.hint}
            onClick={() => onChange(view.value)}
            className={`cursor-pointer hover:bg-content/8 focus-visible:outline-offset-2 ${cell} ${styles.view}`}
          >
            <Icon name={view.icon} />
          </button>
        ))}
        {current >= 0 && (
          <div
            aria-hidden
            style={position}
            className={`pointer-events-none absolute inset-0 flex gap-1 bg-action text-on-action ${styles.mark}`}
          >
            {views.map((view) => (
              <span key={view.value} className={cell}>
                <Icon name={view.icon} />
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
