import { useBones } from "@/components/Loading/useBones";
import { money } from "@/lib/amounts";
import type { Stocked } from "../../../outbox/projected";

const box = "flex-1 rounded-sm bg-surface-subtle p-6 forced-colors:border";
const term = "text-base/[22px] text-content-muted";
const amount =
  "mt-2 font-display text-[1.75rem]/[34px] font-semibold tracking-[-0.012em] tabular-nums [font-stretch:106%]";

export function StockSummary({ materials }: { materials: Stocked[] }) {
  const total = materials.reduce((sum, { stockValue }) => sum + Number(stockValue), 0);
  const low = materials.filter(({ isLow }) => isLow).length;
  const hasLateCosts = materials.some(({ isCostLate }) => isCostLate);

  return (
    <dl {...useBones()} className="flex gap-4">
      <div className={box}>
        <dt className={term}>Total en mercancía</dt>
        <dd className={amount}>{money(total)}</dd>
        {hasLateCosts && <dd className="mt-3 text-base/6 text-content-muted">Falta sumar cargas por enviar.</dd>}
      </div>
      {low > 0 && (
        <div className={`${box} max-lg:hidden`}>
          <dt className={term}>Queda poco</dt>
          <dd className={`${amount} text-warning`}>{low === 1 ? "1 insumo" : `${low} insumos`}</dd>
        </div>
      )}
    </dl>
  );
}
