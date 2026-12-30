import type { PriceRecord } from "@bloque/api/types";
import { onDay } from "@/lib/days";
import { changeOf, compare } from "./priceNote";

export const risesOf = (prices: PriceRecord[]) =>
  prices.filter((price) => price.isLatest && changeOf(price)?.tone === "up").length;

export const risesText = (rises: number) => (rises === 1 ? "Subió 1 precio" : `Subió ${rises} precios`);

export function supplierTotals(prices: PriceRecord[]) {
  const paid = prices.reduce(
    (sum, { unitCost, content, packages }) => sum + Number(unitCost) * Number(content) * Number(packages),
    0,
  );
  return { purchases: new Set(prices.map(({ purchaseId }) => purchaseId)).size, paid };
}

export function historyByMaterial(prices: PriceRecord[], today: string) {
  const ids = [...new Set(prices.map(({ materialId }) => materialId))];

  return ids.flatMap((id) => {
    const records = prices
      .filter(({ materialId }) => materialId === id)
      .sort((a, b) => Number(b.isLatest) - Number(a.isLatest));
    const latest = records[0];
    const first = records.at(-1);
    if (!latest || !first) return [];
    const change = records.length > 1 ? compare(Number(latest.unitCost), Number(first.unitCost)) : null;
    const since = change && { tone: change.tone, text: `${change.text} desde ${onDay(first.purchasedOn, today)}` };
    return [{ id, name: latest.materialName, measure: latest.measure, unitCost: latest.unitCost, since, records }];
  });
}
