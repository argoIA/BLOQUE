import type { PriceRecord } from "@bloque/api/types";
import { changeOf } from "./priceNote";

type LatestChange = { tone: "up" | "down" | "same"; text: string };

export function latestChanges(prices: PriceRecord[]): LatestChange[] {
  const tones = prices.filter(({ isLatest }) => isLatest).map((price) => changeOf(price)?.tone);
  const changes = (["up", "down"] as const).flatMap((tone) => {
    const count = tones.filter((one) => one === tone).length;
    if (count === 0) return [];
    return [{ tone, text: `${tone === "up" ? "Subió" : "Bajó"} ${count} ${count === 1 ? "precio" : "precios"}` }];
  });
  return changes.length > 0 ? changes : [{ tone: "same", text: "Sin cambios" }];
}

export function supplierTotals(prices: PriceRecord[]) {
  const paid = prices.reduce(
    (sum, { unitCost, content, packages }) => sum + Number(unitCost) * Number(content) * Number(packages),
    0,
  );
  return { purchases: new Set(prices.map(({ purchaseId }) => purchaseId)).size, paid };
}

export function historyByMaterial(prices: PriceRecord[]) {
  const ids = [...new Set(prices.map(({ materialId }) => materialId))];

  return ids.flatMap((id) => {
    const records = prices
      .filter(({ materialId }) => materialId === id)
      .sort((a, b) => Number(b.isLatest) - Number(a.isLatest));
    const latest = records[0];
    return latest ? [{ id, name: latest.materialName, measure: latest.measure, records }] : [];
  });
}
