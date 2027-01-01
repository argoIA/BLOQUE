import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";

type Tone = "default" | "muted" | "success" | "warning" | "error" | "to-send";
type StatusTextProps = { icon: IconName; tone: Tone; isStrong?: boolean; children: ReactNode };

const colors: Record<Tone, string> = {
  default: "",
  muted: "text-content-muted",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  "to-send": "text-to-send",
};

export function StatusText({ icon, tone, isStrong = false, children }: StatusTextProps) {
  return (
    <span className={`flex gap-1.5 text-base/6 ${isStrong ? "font-semibold" : "font-medium"} ${colors[tone]}`}>
      <Icon name={icon} size={18} className="mt-0.75 shrink-0" />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </span>
  );
}
