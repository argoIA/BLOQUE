import type { Measure, Supplier } from "@bloque/api/types";
import { perMeasure } from "@/lib/amounts";
import { sameName } from "@/lib/text";

export type PriceNote = { tone: "up" | "down" | "same"; text: string; percent: string; before: number; isOwn: boolean };
type Asked = { supplier: string; materialId: string | undefined; measure: Measure; unitCost: number; day: string };

export function compare(now: number, before: number) {
  const difference = (now - before) / before;
  const percent = String(Math.round(Math.abs(difference) * 100) || "menos de 1");
  if (Math.abs(difference) < 0.001) return { tone: "same" as const, percent, text: "Mismo precio" };
  return difference > 0
    ? { tone: "up" as const, percent, text: `Subió ${percent} %` }
    : { tone: "down" as const, percent, text: `Bajó ${percent} %` };
}

export function priceNote(suppliers: Supplier[], asked: Asked): PriceNote | null {
  const { supplier, materialId, measure, unitCost, day } = asked;
  if (!materialId || !(unitCost > 0)) return null;

  const past = suppliers
    .filter(({ lastPurchasedOn }) => lastPurchasedOn <= day)
    .sort((a, b) => b.lastPurchasedOn.localeCompare(a.lastPurchasedOn))
    .flatMap(({ name, materials }) =>
      materials
        .filter((material) => material.materialId === materialId)
        .map(({ priceUsd, content }) => ({ name, unitCost: Number(priceUsd) / Number(content) })),
    )
    .filter((offer) => offer.unitCost > 0);

  const own = past.find(({ name }) => sameName(name, supplier));
  if (own) {
    const { tone, percent, text } = compare(unitCost, own.unitCost);
    const before = tone === "same" ? "" : `. Antes: ${perMeasure(own.unitCost, measure)}`;
    return { tone, percent, text: text + before, before: own.unitCost, isOwn: true };
  }

  const other = past[0];
  if (!other) return null;
  const { tone, percent } = compare(unitCost, other.unitCost);
  const start = { same: "Mismo precio que", up: "Más caro que", down: "Más barato que" }[tone];
  const text = `${start} ${other.name}: ${perMeasure(other.unitCost, measure)}`;
  return { tone, percent, text, before: other.unitCost, isOwn: false };
}
