import type { Material, Movement, PriceRecord } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { useBones } from "@/components/Loading/useBones";
import { PriceChange } from "@/components/PriceChange";
import { listRow } from "@/components/Table/cell";
import { SectionTitle } from "../../../components/SectionTitle";
import { detailsOf, fixLabel, movedQuantity, titleOf, traceLines } from "../../movementText";
import { changeOf } from "../../priceNote";

type MovementListProps = {
  home: string;
  material: Material;
  movements: Movement[];
  prices: PriceRecord[];
  today: string;
};

export function MovementList({ home, material: { id, measure }, movements, prices, today }: MovementListProps) {
  const bones = useBones();
  return (
    <section>
      <SectionTitle>Movimientos</SectionTitle>
      <ul {...bones} className="mt-4 rounded-sm bg-surface-subtle p-2 forced-colors:border">
        {movements.map((movement) => {
          const isCancelled = movement.status === "cancelled";
          const crossed = isCancelled ? "text-content-muted line-through" : "";
          const price = prices.find(({ purchaseId }) => purchaseId === movement.id);
          const change = price && !isCancelled ? changeOf(price) : null;
          const href =
            movement.kind === "purchase"
              ? `${home}/purchases/${movement.id}?material=${id}`
              : `${home}/${id}/stock-outs/${movement.id}`;

          return (
            <li key={movement.id} className={`@container ${listRow}`}>
              <div className="flex justify-between gap-4 text-base/6">
                <h3 className={`min-w-0 font-semibold wrap-anywhere ${crossed}`}>{titleOf(movement)}</h3>
                <p className={`shrink-0 text-right tabular-nums ${crossed}`}>{movedQuantity(movement, measure)}</p>
              </div>
              <div className="mt-3 flex flex-col gap-3 text-sm/5 wrap-anywhere text-content-muted">
                <dl className={`flex flex-col gap-3 @lg:grid @lg:grid-cols-3 ${crossed}`}>
                  {detailsOf(movement, today).map(({ name, prefix, lines }) => (
                    <div key={name}>
                      <dt className="mb-2 hidden font-medium @lg:block">{name}</dt>
                      {lines.map((line) => (
                        <dd key={line} className="not-first-of-type:mt-3 @lg:text-content">
                          {prefix && <span className="@lg:hidden">{prefix}</span>}
                          {line}
                        </dd>
                      ))}
                    </div>
                  ))}
                </dl>
                {movement.kind === "stock_out" && movement.note && <p>«{movement.note}»</p>}
                {change && <PriceChange tone={change.tone}>{change.text}</PriceChange>}
                {traceLines(movement, id, measure, today).map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              {!isCancelled && (
                <ButtonLink
                  variant="secondary"
                  size="md"
                  href={href}
                  aria-label={fixLabel(movement, today)}
                  className="mt-6"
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
