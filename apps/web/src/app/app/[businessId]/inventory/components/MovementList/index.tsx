import type { Material, Movement, PriceRecord } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { PriceChange } from "@/components/PriceChange";
import { SectionTitle } from "../../../components/SectionTitle";
import { detailOf, fixLabel, movedQuantity, titleOf, traceOf } from "../../movementText";
import { changeOf } from "../../priceNote";

type MovementListProps = {
  home: string;
  material: Material;
  movements: Movement[];
  prices: PriceRecord[];
  today: string;
};

export function MovementList({ home, material: { id, measure }, movements, prices, today }: MovementListProps) {
  return (
    <section>
      <SectionTitle>Movimientos</SectionTitle>
      <ul className="mt-4 rounded-sm bg-surface-subtle p-2 forced-colors:border">
        {movements.map((movement) => {
          const isCancelled = movement.status === "cancelled";
          const crossed = isCancelled ? "text-content-muted line-through" : "";
          const price = prices.find(({ purchaseId }) => purchaseId === movement.id);
          const change = price && !isCancelled ? changeOf(price) : null;
          const trace = traceOf(movement, id, measure, today);
          const href =
            movement.kind === "purchase"
              ? `${home}/purchases/${movement.id}?material=${id}`
              : `${home}/${id}/stock-outs/${movement.id}`;

          return (
            <li key={movement.id} className="bg-surface px-3 py-6 not-last:border-b not-last:border-line">
              <div className="flex justify-between gap-4 text-base/6">
                <h3 className={`min-w-0 font-semibold wrap-anywhere ${crossed}`}>{titleOf(movement)}</h3>
                <p className={`shrink-0 text-right tabular-nums ${crossed}`}>{movedQuantity(movement, measure)}</p>
              </div>
              <div className="mt-2 flex flex-col gap-2 text-sm/5 wrap-anywhere text-content-muted">
                <p className={crossed}>{detailOf(movement, today)}</p>
                {movement.kind === "stock_out" && movement.note && <p>«{movement.note}»</p>}
                {change && <PriceChange tone={change.tone}>{change.text}</PriceChange>}
                {trace && <p>{trace}</p>}
              </div>
              {!isCancelled && (
                <ButtonLink
                  variant="secondary"
                  size="md"
                  href={href}
                  aria-label={fixLabel(movement, today)}
                  className="mt-4"
                >
                  Corregir
                </ButtonLink>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
