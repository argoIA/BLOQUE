import { useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/Button";
import { QuantityField } from "@/components/QuantityField";
import { listRow, rowTitle } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import type { Errors } from "../../../inventory/checkLoad";
import { type DraftLine, keyOf, type OrderRow, type Sellable } from "../../orderDraft";
import { ProductPick } from "../ProductPick";

type OrderLinesFieldProps = {
  rows: OrderRow[];
  products: Sellable[];
  errors: Errors;
  onChange: (lines: DraftLine[], ...cleared: string[]) => void;
};

const focusOn = (label: string) =>
  document.querySelector<HTMLElement>(`main input[aria-label="${CSS.escape(label)}"]`)?.focus();
const labelOf = (name: string) => `Cantidad de ${name}`;

export function OrderLinesField({ rows, products, errors, onChange }: OrderLinesFieldProps) {
  const [isPicking, setIsPicking] = useState(false);
  const lines = rows.map(({ productId, amount }) => ({ productId, amount }));
  const others = products.filter(({ id }) => !rows.some(({ productId }) => productId === id));

  function add(productId: string) {
    flushSync(() => {
      setIsPicking(false);
      onChange([...lines, { productId, amount: "1" }]);
    });
    focusOn(labelOf(products.find(({ id }) => id === productId)?.name ?? ""));
  }

  function remove(productId: string) {
    flushSync(() =>
      onChange(
        lines.filter((line) => line.productId !== productId),
        keyOf(productId),
      ),
    );
    document.querySelector<HTMLElement>("main [data-add]")?.focus();
  }

  return (
    <div>
      {rows.length > 0 && (
        <ul aria-label="Productos del pedido" className="mb-4 rounded-sm bg-surface-subtle p-2">
          {rows.map(({ productId, amount, product: { name, price }, total }) => (
            <li key={productId} className={`${listRow} px-4 py-6`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 wrap-anywhere">
                  <span className={rowTitle}>{name}</span>
                  <span className="mt-2 block text-base/6 text-content-muted">{money(Number(price))} por unidad</span>
                </div>
                <button
                  type="button"
                  aria-label={`Quitar ${name}`}
                  onClick={() => remove(productId)}
                  className="-my-2.5 -mr-2 min-h-11 cursor-pointer rounded-sm px-2 text-base/6 underline underline-offset-4 hover:bg-surface-muted active:bg-line"
                >
                  Quitar
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <QuantityField
                  label={labelOf(name)}
                  value={amount}
                  error={errors[keyOf(productId)]}
                  onChange={(next) =>
                    onChange(
                      lines.map((line) => (line.productId === productId ? { productId, amount: next } : line)),
                      keyOf(productId),
                    )
                  }
                />
                <span className="ml-auto flex min-h-12 items-center text-base/6 font-semibold tabular-nums">
                  {money(total)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <Button variant="secondary" size="lg" icon="plus" data-add onClick={() => setIsPicking(true)}>
          Agregar producto
        </Button>
      )}
      {isPicking && <ProductPick products={others} onPick={add} onClose={() => setIsPicking(false)} />}
    </div>
  );
}
