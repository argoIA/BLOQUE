import { ButtonLink } from "@/components/ButtonLink";
import { PriceChange } from "@/components/PriceChange";
import { perMeasure } from "@/lib/amounts";
import { dayName } from "@/lib/days";
import { boughtText } from "../../movementText";
import { changeOf } from "../../priceNote";
import type { historyByMaterial } from "../../supplierPrices";

type PriceHistoryProps = {
  home: string;
  supplierId: string;
  history: ReturnType<typeof historyByMaterial>[number];
  today: string;
};

export function PriceHistory({ home, supplierId, history, today }: PriceHistoryProps) {
  const { name, measure, unitCost, since, records } = history;

  return (
    <section className="rounded-sm bg-surface-subtle p-2 forced-colors:border">
      <div className="px-3 pt-4 pb-5 text-lg/[26px] font-semibold">
        <div className="flex justify-between gap-4">
          <h2 className="min-w-0 wrap-anywhere">{name}</h2>
          <p className="shrink-0 tabular-nums">{perMeasure(Number(unitCost), measure)}</p>
        </div>
        {since && (
          <p className="mt-2">
            <PriceChange tone={since.tone}>{since.text}</PriceChange>
          </p>
        )}
      </div>
      <ul>
        {records.map((record) => {
          const change = changeOf(record);
          const day = dayName(record.purchasedOn, today);

          return (
            <li key={record.purchaseId} className="bg-surface px-3 py-6 not-last:border-b not-last:border-line">
              <div className="flex justify-between gap-4">
                <div className="min-w-0 wrap-anywhere">
                  <h3 className="text-base/6 font-semibold">{day}</h3>
                  <p className="mt-2 text-sm/5 text-content-muted">{boughtText(record)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2 tabular-nums">
                  <p className="text-base/6">{perMeasure(Number(record.unitCost), measure)}</p>
                  {change && <PriceChange tone={change.tone}>{change.text}</PriceChange>}
                </div>
              </div>
              <ButtonLink
                variant="secondary"
                size="md"
                href={`${home}/purchases/${record.purchaseId}?supplier=${supplierId}`}
                aria-label={`Corregir compra de ${day.toLowerCase()}: ${name}`}
                className="mt-4"
              >
                Corregir
              </ButtonLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
