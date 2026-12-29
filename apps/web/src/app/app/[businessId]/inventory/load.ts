import type { Currency, NewPurchase, Packaging, RateKind, Supplier } from "@bloque/api/types";
import { positive, typedMoney, typedNumber } from "@/lib/amounts";
import { measureOf } from "./packaging";

export type Line = {
  id: string;
  name: string;
  packaging: Packaging;
  content: string;
  price: string;
  packages: string;
  original: { price: string; converted: string } | null;
};
export type Payment = { currency: Currency; rateKind: RateKind; customRate: string; day: string };
export type Load = Payment & {
  id: string;
  supplier: string;
  withoutSupplier: boolean;
  lines: Line[];
  entry: Line;
};

export const newEntry = (): Line => ({
  id: crypto.randomUUID(),
  name: "",
  packaging: "sack",
  content: "",
  price: "",
  packages: "",
  original: null,
});

export const emptyLoad = (day: string): Load => ({
  id: crypto.randomUUID(),
  supplier: "",
  withoutSupplier: false,
  lines: [],
  entry: newEntry(),
  currency: "USD",
  rateKind: "bcv_usd",
  customRate: "",
  day,
});

const isTyped = ({ name, price, packages }: Line) => [name, price, packages].some((text) => text.trim() !== "");

export const isStarted = (load: Load) => load.lines.length > 0 || isTyped(load.entry);
export const hasQuantities = (load: Load) => load.lines.some(({ packages }) => packages.trim() !== "");
export const isEntryBlank = (entry: Line) => !isTyped(entry);

export const withEntry = (load: Load, knownId: string | undefined): Load => ({
  ...load,
  supplier: load.supplier.trim(),
  lines: [...load.lines, { ...load.entry, id: knownId ?? load.entry.id, name: load.entry.name.trim() }],
  entry: newEntry(),
});

export function parseLoad(draft: string | null, day: string): Load {
  try {
    const saved = draft && (JSON.parse(draft) as Load);
    if (saved && typeof saved.id === "string" && Array.isArray(saved.lines) && saved.entry && isStarted(saved)) {
      return saved;
    }
  } catch {
    return emptyLoad(day);
  }
  return emptyLoad(day);
}

export function repeatLoad(supplier: Supplier, archived: Set<string>, day: string): Load {
  const currency = supplier.lastCurrency;

  return {
    ...emptyLoad(day),
    supplier: supplier.name,
    currency,
    rateKind: supplier.lastRateKind ?? "bcv_usd",
    lines: supplier.materials
      .filter(({ materialId }) => !archived.has(materialId))
      .map(({ materialId, name, packaging, content, priceUsd }) => ({
        ...newEntry(),
        id: materialId,
        name,
        packaging,
        content: typedNumber(content),
        price: currency === "USD" ? typedMoney(Number(priceUsd)) : "",
      })),
  };
}

export const contentOf = ({ packaging, content }: Line) => (packaging === "loose" ? "1" : positive(content));

export const quantityOf = (entry: Line) => Number(contentOf(entry) ?? NaN) * Number(positive(entry.packages) ?? NaN);

export function toPurchase(load: Load): NewPurchase {
  const isCustom = load.currency === "VES" && load.rateKind === "custom";

  return {
    id: load.id,
    purchasedOn: load.day,
    supplierName: load.withoutSupplier ? null : load.supplier.trim(),
    currency: load.currency,
    rateKind: load.currency === "VES" ? load.rateKind : null,
    rate: isCustom ? (positive(load.customRate, 8) ?? "") : null,
    lines: load.lines
      .filter(({ packages }) => packages.trim() !== "")
      .map((line) => ({
        materialId: line.id,
        name: line.name,
        measure: measureOf(line.packaging),
        packaging: line.packaging,
        content: contentOf(line) ?? "",
        packages: positive(line.packages) ?? "",
        price: positive(line.price) ?? "",
      })),
  };
}
