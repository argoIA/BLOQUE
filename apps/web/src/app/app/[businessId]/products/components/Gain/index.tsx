import { Icon } from "@/components/Icon";
import { money } from "@/lib/amounts";

type GainProps = { gain: number | null; saysLoss?: boolean };

export function Gain({ gain, saysLoss = false }: GainProps) {
  if (gain === null) return "—";
  if (Math.abs(gain) < 0.005) return money(0);
  const isLoss = gain < 0;

  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${isLoss ? "text-warning" : "text-success"}`}>
      <Icon name={isLoss ? "arrow-down" : "arrow-up"} size={16} className="shrink-0" />
      {isLoss && saysLoss && "Pierdes "}
      {money(Math.abs(gain))}
    </span>
  );
}
