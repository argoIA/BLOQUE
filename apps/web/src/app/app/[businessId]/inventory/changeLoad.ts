import type { Supplier } from "@bloque/api/types";
import { sameName } from "@/lib/text";
import { convertPrice } from "./convertPrices";
import { emptyLoad, hasQuantities, isEntryBlank, type Load, type Payment, repeatLoad } from "./load";
import { rateFor, type RatesByDay } from "./rates";

function convertAll(before: Load, after: Load, rate: number | undefined): Load {
  const change = { from: before.currency, to: after.currency, rate };
  return {
    ...after,
    lines: after.lines.map((line) => convertPrice(line, change)),
    entry: convertPrice(after.entry, change),
  };
}

export function changePayment(load: Load, change: Partial<Payment>, known: RatesByDay): Load {
  const next = { ...load, ...change };
  const entersVes = load.currency === "USD" && next.currency === "VES";
  if (entersVes && rateFor(next, known) === null) next.rateKind = "bcv_usd";
  return convertAll(load, next, rateFor(next, known)?.value);
}

export const applyRates = (load: Load, known: RatesByDay): Load =>
  convertAll(load, load, rateFor(load, known)?.value);

export type Pick = { step: "entry" | "lines"; load: Load } | { step: "swap"; next: string };

export type Shelf = { suppliers: Supplier[]; archived: Set<string>; today: string };

export function pickSupplier(load: Load, name: string, { suppliers, archived, today }: Shelf, isFresh = false): Pick {
  const known = suppliers.find((supplier) => sameName(supplier.name, name));
  const target = known?.name ?? name.trim();

  const isTyped = !isEntryBlank(load.entry);

  if (!isFresh && (hasQuantities(load) || (isTyped && known))) {
    if (!sameName(target, load.supplier)) return { step: "swap", next: target };
    return { step: load.lines.length > 0 ? "lines" : "entry", load };
  }
  if (known) return { step: "lines", load: repeatLoad(known, archived, today) };

  const owner = { supplier: target, withoutSupplier: target === "" };
  const isKept = !isFresh && isTyped && load.lines.length === 0;
  return { step: "entry", load: { ...(isKept ? load : emptyLoad(today)), ...owner } };
}
