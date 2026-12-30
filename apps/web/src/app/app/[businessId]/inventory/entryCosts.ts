import type { Material, Supplier } from "@bloque/api/types";
import { positiveNumber, typedMoney } from "@/lib/amounts";
import { sameName } from "@/lib/text";
import { contentOf, type Line, type Load, quantityOf } from "./load";
import { measureOf } from "./packaging";
import { offersOf, priceNote } from "./priceNote";
import { toUsd, type UsedRate } from "./rates";

export const unitCostOf = (entry: Line, load: Load, rate: UsedRate | null) =>
  toUsd(positiveNumber(entry.price), load, rate) / Number(contentOf(entry) ?? NaN);

export function entryCosts(load: Load, rate: UsedRate | null, materials: Material[], suppliers: Supplier[]) {
  const { entry, supplier, withoutSupplier, currency, day } = load;
  const measure = measureOf(entry.packaging);
  const known = materials.find(({ name }) => sameName(name, entry.name));
  const unitCost = unitCostOf(entry, load, rate);

  return {
    unitCost,
    entered: quantityOf(entry),
    note: withoutSupplier
      ? null
      : priceNote(offersOf(suppliers), { supplier, materialId: known?.measure === measure ? known.id : undefined, measure, unitCost, day }),
    averagePrice: withoutSupplier && known?.measure === measure ? average(known) : null,
  };

  function average({ averageCost }: Material) {
    const price = Number(averageCost) * Number(contentOf(entry) ?? NaN) * (currency === "VES" ? (rate?.value ?? NaN) : 1);
    return price > 0 && typedMoney(price) !== entry.price ? { unitCost: Number(averageCost), price } : null;
  }
}
