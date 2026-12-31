import { Icon } from "@/components/Icon";
import { money } from "@/lib/amounts";

export function GainText({ gain }: { gain: number | null }) {
  if (gain === null) return "—";
  if (Math.abs(gain) < 0.005) return <span className="font-semibold">Ganas {money(0)}</span>;
  if (gain > 0) return <span className="font-semibold text-success">Ganas {money(gain)}</span>;

  return (
    <span className="flex gap-1.5 font-semibold text-warning">
      <Icon name="alert-warning" size={18} className="mt-[3px] shrink-0" />
      Pierdes {money(-gain)}
    </span>
  );
}
