import type { Supplier } from "@bloque/api/types";
import { money, perMeasure, positiveNumber } from "@/lib/amounts";
import { unitCostOf } from "./entryCosts";
import type { Line, Load } from "./load";
import { measureOf } from "./packaging";
import { type PriceNote, priceNote } from "./priceNote";
import type { UsedRate } from "./rates";

export type LineCost = { unit: string; total: string; note: PriceNote | null };

const totalOf = ({ packages, price }: Line) => positiveNumber(packages) * positiveNumber(price);

export function lineCost(line: Line, load: Load, rate: UsedRate | null, suppliers: Supplier[]): LineCost {
  const measure = measureOf(line.packaging);
  const unitCost = unitCostOf(line, load, rate);
  const total = totalOf(line);

  return {
    unit: unitCost > 0 ? perMeasure(unitCost, measure) : "—",
    total: total > 0 ? money(total, load.currency) : "—",
    note: load.withoutSupplier
      ? null
      : priceNote(suppliers, { supplier: load.supplier, materialId: line.id, measure, unitCost, day: load.day }),
  };
}

export const loadTotal = ({ lines }: Load) => lines.reduce((sum, line) => sum + (totalOf(line) || 0), 0);
