import type { PriceRecord } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { useBones } from "@/components/Loading/useBones";
import { PriceChange } from "@/components/PriceChange";
import { listCard } from "@/components/Table/cell";
import { perMeasure } from "@/lib/amounts";
import { dayName } from "@/lib/days";
import { SectionTitle } from "../../../components/SectionTitle";
import { changeOf } from "../../priceNote";

export function SupplierPrices({ home, prices, today }: { home: string; prices: PriceRecord[]; today: string }) {
  const bones = useBones();
  const latest = prices.filter(({ isLatest }) => isLatest).sort((a, b) => Number(a.unitCost) - Number(b.unitCost));
  if (latest.length === 0) return null;

  return (
    <section>
      <SectionTitle>Último precio de cada proveedor</SectionTitle>
      {latest.length > 1 && <p className="mt-1 text-sm/5 text-content-muted">Del más barato al más caro.</p>}
      <ul {...bones} className="mt-4 flex flex-col gap-4">
        {latest.map((price) => {
          const change = changeOf(price);

          return (
            <li
              key={price.supplierId}
              className={`flex items-center justify-between gap-4 ${listCard}`}
            >
              <div className="min-w-0 text-base/6 wrap-anywhere">
                <h3 className="font-semibold">{price.supplierName}</h3>
                <p className="mt-3 tabular-nums">{perMeasure(Number(price.unitCost), price.measure)}</p>
                <p className="mt-3 text-sm/5 text-content-muted">{dayName(price.purchasedOn, today)}</p>
                {change && (
                  <p className="mt-3">
                    <PriceChange tone={change.tone}>{change.text}</PriceChange>
                  </p>
                )}
              </div>
              <ButtonLink
                variant="secondary"
                mobileIcon="eye"
                href={`${home}/suppliers/${price.supplierId}`}
                aria-label={`Ver ${price.supplierName}`}
              >
                Ver
              </ButtonLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
