import type { PriceRecord } from "@bloque/api/types";
import { PriceChange } from "@/components/PriceChange";
import { perMeasure } from "@/lib/amounts";
import { dayName } from "@/lib/days";
import { SectionTitle } from "../../../components/SectionTitle";
import { changeOf } from "../../priceNote";

export function SupplierPrices({ prices, today }: { prices: PriceRecord[]; today: string }) {
  const latest = prices.filter(({ isLatest }) => isLatest).sort((a, b) => Number(a.unitCost) - Number(b.unitCost));
  if (latest.length === 0) return null;

  return (
    <section>
      <SectionTitle>Último precio de cada proveedor</SectionTitle>
      {latest.length > 1 && <p className="mt-1 text-sm/5 text-content-muted">Del más barato al más caro.</p>}
      <ul className="mt-4 flex flex-col gap-4">
        {latest.map((price) => {
          const change = changeOf(price);

          return (
            <li
              key={price.supplierId}
              className="flex items-center justify-between gap-4 rounded-sm border border-line-strong p-4 py-5"
            >
              <div className="min-w-0 text-base/6 wrap-anywhere">
                <h3 className="font-semibold">
                  {price.supplierName}: {perMeasure(Number(price.unitCost), price.measure)}
                </h3>
                <p className="mt-1 text-sm/5 text-content-muted">{dayName(price.purchasedOn, today)}</p>
                {change && (
                  <p className="mt-2">
                    <PriceChange tone={change.tone}>{change.text}</PriceChange>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
