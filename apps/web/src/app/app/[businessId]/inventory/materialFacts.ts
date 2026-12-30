import type { Material, Supplier } from "@bloque/api/types";
import { money, perMeasure, quantity } from "@/lib/amounts";
import { supplierNames, suppliersOf } from "./suppliersOf";

const LOW_SHARE = 0.2;

export function materialFacts(material: Material, suppliers: Supplier[]) {
  const { id, measure, stock, stockAfterPurchase, lowStockAt, averageCost, stockValue } = material;
  const loaded = Number(stockAfterPurchase ?? 0);
  const left = quantity(Number(stock), measure);
  const lowAt = lowStockAt === null ? loaded * LOW_SHARE : Number(lowStockAt);

  return [
    { name: "Queda", value: Number(stock) < loaded ? `${left} de ${quantity(loaded, measure)}` : left },
    { name: "Aviso al quedar", value: lowAt > 0 ? quantity(lowAt, measure) : "—" },
    { name: "Costo promedio", value: averageCost === null ? "—" : perMeasure(Number(averageCost), measure) },
    { name: "Valor", value: money(Number(stockValue)) },
    { name: "Proveedor", value: supplierNames(suppliersOf(id, suppliers)) },
  ];
}
