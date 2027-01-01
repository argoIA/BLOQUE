import type { Supplier } from "@bloque/api/types";
import { money, perMeasure, quantity } from "@/lib/amounts";
import type { Stocked } from "../outbox/projected";
import { availableText, isReserved, reservedText } from "./stockParts";
import { lowLimit } from "./lowText";
import { supplierNames, suppliersOf } from "./suppliersOf";

export function materialFacts(material: Stocked, suppliers: Supplier[]) {
  const { id, measure, stock, stockAfterPurchase, averageCost, stockValue, coming, leaving } = material;
  const loaded = Number(stockAfterPurchase ?? 0);
  const left = quantity(Number(stock), measure);
  const lowAt = lowLimit(material);

  return [
    { name: "Disponible para vender", value: availableText(material) },
    ...(isReserved(material) ? [{ name: "Apartado", value: reservedText(material) }] : []),
    {
      name: "En el almacén",
      value: Number(stock) < loaded ? `${left} de ${quantity(loaded, measure)}` : left,
    },
    ...(coming > 0 ? [{ name: "Entra, sin enviar", value: `+${quantity(coming, measure)}` }] : []),
    ...(leaving > 0 ? [{ name: "Sale, sin enviar", value: `−${quantity(leaving, measure)}` }] : []),
    { name: "Aviso al quedar", value: lowAt > 0 ? quantity(lowAt, measure) : "—" },
    { name: "Costo promedio", value: averageCost === null ? "—" : perMeasure(Number(averageCost), measure) },
    { name: "Valor", value: money(Number(stockValue)) },
    { name: "Proveedor", value: supplierNames(suppliersOf(id, suppliers)) },
  ];
}
