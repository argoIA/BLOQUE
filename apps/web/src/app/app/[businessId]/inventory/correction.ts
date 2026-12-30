import type { Purchase, PurchaseCorrection } from "@bloque/api/types";
import { positive, typedNumber, typedPrice } from "@/lib/amounts";
import { checkPayment, type Errors } from "./checkLoad";
import type { Change } from "./effectText";
import { contentOf, emptyLoad, type Load, newEntry, toPurchase } from "./load";
import type { RatesByDay } from "./rates";

export function loadFrom(purchase: Purchase): Load {
  const { purchasedOn, supplierName, currency, rateKind, rate, lines } = purchase;

  return {
    ...emptyLoad(purchasedOn),
    supplier: supplierName ?? "",
    withoutSupplier: supplierName === null,
    currency,
    rateKind: rateKind ?? "bcv_usd",
    customRate: rateKind === "custom" && rate ? typedPrice(rate) : "",
    lines: lines
      .filter(({ removed }) => !removed)
      .map(({ materialId, name, packaging, content, packages, price }) => ({
        ...newEntry(),
        id: materialId,
        name,
        packaging,
        content: typedNumber(content),
        packages: typedNumber(packages),
        price: typedPrice(price),
      })),
  };
}

export function toCorrection(load: Load, version: number): PurchaseCorrection {
  const { purchasedOn, supplierName, currency, rateKind, rate, lines } = toPurchase(load);

  return {
    version,
    purchasedOn,
    supplierName: supplierName || null,
    currency,
    rateKind,
    rate,
    lines: lines.map(({ materialId, packaging, content, packages, price }) => ({
      materialId,
      packaging,
      content,
      packages,
      price,
    })),
  };
}

export function checkCorrection(load: Load, noun: string, hasRate: boolean, today: string) {
  const errors: Errors = checkPayment(load, hasRate, today);
  const wrong = load.lines.flatMap((line) => [
    ...(positive(line.packages) ? [] : [`packages:${line.id}`]),
    ...(contentOf(line) ? [] : [`content:${line.id}`]),
    ...(positive(line.price) ? [] : [`price:${line.id}`]),
  ]);
  wrong.forEach((key) => (errors[key] = "Escribe un número mayor que cero."));

  if (load.lines.length === 0) return { errors, summary: `Para quitarlo todo, anula la ${noun}.` };
  return {
    errors,
    summary: wrong.length > 0 ? "Escribe números mayores que cero en los campos marcados." : null,
  };
}

const amountIn = ({ lines }: Pick<PurchaseCorrection, "lines">, materialId: string) =>
  lines
    .filter((line) => line.materialId === materialId)
    .reduce((sum, { content, packages }) => sum + Number(content) * Number(packages), 0);

export function changesOf(purchase: Purchase, after: Pick<PurchaseCorrection, "lines"> | null): Change[] {
  const kept = purchase.lines.filter(({ removed }) => !removed);

  return kept.map(({ materialId, name, measure }) => ({
    name,
    measure,
    by: (after ? amountIn(after, materialId) : 0) - amountIn({ lines: kept }, materialId),
  }));
}

export const ratesOf = ({ purchasedOn, rateKind, rate, rateOn }: Purchase): RatesByDay =>
  rate && rateOn && (rateKind === "bcv_usd" || rateKind === "bcv_eur")
    ? { [purchasedOn]: [{ kind: rateKind, rate, rateOn, source: "purchase" }] }
    : {};
