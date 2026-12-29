import { Icon } from "@/components/Icon";

type PriceChangeProps = { tone: "up" | "down" | "same"; children: string };

const colors = { up: "text-warning", down: "text-success", same: "text-content-muted" };

export function PriceChange({ tone, children }: PriceChangeProps) {
  return (
    <span className={`flex gap-1 text-sm/5 font-medium ${colors[tone]}`}>
      {tone !== "same" && (
        <Icon name={tone === "up" ? "arrow-up" : "arrow-down"} size={16} className="mt-0.5 -ml-1 shrink-0" />
      )}
      <span className="min-w-0">{children}</span>
    </span>
  );
}
