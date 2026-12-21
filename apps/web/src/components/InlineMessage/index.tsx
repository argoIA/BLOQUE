import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";

type Tone = "error" | "warning" | "info" | "success" | "to-send";

type InlineMessageProps = {
  tone: Tone;
  title?: string;
  children?: ReactNode;
};

const tones: Record<Tone, { icon: IconName; color: string; box: string }> = {
  error: { icon: "alert-error", color: "text-error", box: "border-transparent bg-surface-muted" },
  warning: { icon: "alert-warning", color: "text-warning", box: "border-transparent bg-surface-muted" },
  info: { icon: "alert-info", color: "text-content-muted", box: "border-transparent bg-surface-muted" },
  success: { icon: "status-success", color: "text-success", box: "border-transparent bg-surface-muted" },
  "to-send": { icon: "status-to-send", color: "text-to-send", box: "border-dashed border-to-send bg-surface" },
};

export function InlineMessage({ tone, title, children }: InlineMessageProps) {
  const { icon, color, box } = tones[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex gap-3 rounded-sm border p-4 text-[15px]/[22px] text-content ${box}`}
    >
      <Icon name={icon} className={`mt-px shrink-0 ${color}`} />
      <p>
        {title && <strong className={`font-semibold ${color}`}>{title}</strong>} {children}
      </p>
    </div>
  );
}
