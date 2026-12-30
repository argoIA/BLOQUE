import type { Measure, PriceRecord, Supplier } from "@bloque/api/types";
import { perMeasure } from "@/lib/amounts";
import { sameName } from "@/lib/text";

export type PriceNote = { tone: "up" | "down" | "same"; text: string; percent: string; before: number; isOwn: boolean };
export type Offer = { supplier: string; materialId: string; day: string; unitCost: number };
type Asked = { supplier: string; materialId: string | undefined; measure: Measure; unitCost: number; day: string };

export function compare(now: number, before: number) {
  const difference = (now - before) / before;
  const percent = String(Math.round(Math.abs(difference) * 100) || "menos de 1");
  if (Math.abs(difference) < 0.001) return { tone: "same" as const, percent, text: "Mismo precio" };
  return difference > 0
    ? { tone: "up" as const, percent, text: `Subió ${percent} %` }
    : { tone: "down" as const, percent, text: `Bajó ${percent} %` };
}

export const changeOf = ({ unitCost, previousUnitCost }: PriceRecord) =>
  previousUnitCost === null ? null : compare(Number(unitCost), Number(previousUnitCost));

export const offersOf = (suppliers: Supplier[]): Offer[] =>
  suppliers.flatMap(({ name, lastPurchasedOn, materials }) =>
    materials.map(({ materialId, priceUsd, content }) => ({
      supplier: name,
      materialId,
      day: lastPurchasedOn,
      unitCost: Number(priceUsd) / Number(content),
    })),
  );

export const offersWithout = (purchaseId: string, prices: PriceRecord[]): Offer[] =>
  prices
    .filter((price) => price.purchaseId !== purchaseId)
    .map(({ supplierName, materialId, purchasedOn, unitCost }) => ({
      supplier: supplierName,
      materialId,
      day: purchasedOn,
      unitCost: Number(unitCost),
    }));

export function priceNote(offers: Offer[], asked: Asked): PriceNote | null {
  const { supplier, materialId, measure, unitCost, day } = asked;
  if (!materialId || !(unitCost > 0)) return null;

  const past = offers
    .filter((offer) => offer.materialId === materialId && offer.day <= day && offer.unitCost > 0)
    .sort((a, b) => b.day.localeCompare(a.day));

  const own = past.find((offer) => sameName(offer.supplier, supplier));
  if (own) {
    const { tone, percent, text } = compare(unitCost, own.unitCost);
    const before = tone === "same" ? "" : `. Antes: ${perMeasure(own.unitCost, measure)}`;
    return { tone, percent, text: text + before, before: own.unitCost, isOwn: true };
  }

  const other = past[0];
  if (!other) return null;
  const { tone, percent } = compare(unitCost, other.unitCost);
  const start = { same: "Mismo precio que", up: "Más caro que", down: "Más barato que" }[tone];
  const text = `${start} ${other.supplier}: ${perMeasure(other.unitCost, measure)}`;
  return { tone, percent, text, before: other.unitCost, isOwn: false };
}
