import { useMemo } from "react";
import type { Queue } from "../outbox/projected";
import { useOutbox } from "../outbox/useOutbox";
import type { SaleData } from "./order";
import type { Sellable } from "./orderDraft";

export function sellable({ products, at }: SaleData, { items, sent, held }: Queue): Sellable[] {
  const arrived = sent.filter(({ savedAt }) => savedAt > at).map(({ item }) => item);
  const arrivedIds = new Set(sent.map(({ item }) => item.id));
  const waiting = items.filter(({ id, refusal }) => refusal === null && !arrivedIds.has(id));
  const changes = [...arrived, ...waiting].filter(({ id }) => id !== held);
  const mayGrow = changes.some(({ kind }) => kind === "purchase");
  const taken = new Map<string, number>();

  for (const change of changes) {
    if (change.kind !== "order") continue;
    for (const { productId, quantity } of change.content.lines) {
      taken.set(productId, (taken.get(productId) ?? 0) + quantity);
    }
  }

  return products
    .filter(({ status }) => status === "active")
    .map(({ id, name, price, available }) => ({
      id,
      name,
      price,
      available: available === null || mayGrow ? null : Math.max(available - (taken.get(id) ?? 0), 0),
    }));
}

export function useSale(sale: SaleData) {
  const { items, sent, held } = useOutbox();
  return useMemo(() => sellable(sale, { items: items ?? [], sent, held }), [sale, items, sent, held]);
}
