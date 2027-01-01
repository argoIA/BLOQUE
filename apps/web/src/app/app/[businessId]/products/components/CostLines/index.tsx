import { money } from "@/lib/amounts";
import type { CostLine } from "../../product";

const shown = ({ cost }: CostLine) => {
  if (cost === null) return "—";
  return cost < 0.005 ? "menos de $0,01" : money(cost);
};

const detail = ({ amount, cost }: CostLine) => {
  if (!amount) return "Falta la cantidad";
  return cost === null ? `${amount}, sin costo todavía` : amount;
};

export function CostLines({ lines }: { lines: CostLine[] }) {
  if (lines.length === 0) return null;

  return (
    <dl
      aria-live="off"
      className="mb-5 flex flex-col gap-4 border-b border-line-strong pb-5 text-base/6 tabular-nums"
    >
      {lines.map((line) => (
        <div key={line.key} className="flex justify-between gap-4">
          <dt className="min-w-0 wrap-anywhere">
            {line.name}
            <span className="block text-content-muted">{detail(line)}</span>
          </dt>
          <dd className="shrink-0 text-right">{shown(line)}</dd>
        </div>
      ))}
    </dl>
  );
}
