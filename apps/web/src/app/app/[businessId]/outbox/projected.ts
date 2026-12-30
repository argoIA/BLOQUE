import type { Material } from "@bloque/api/types";
import type { OutboxItem } from "./item";

type Line = Extract<OutboxItem, { kind: "purchase" }>["content"]["lines"][number];

const exact = (value: number) => value.toFixed(6).replace(/\.?0+$/, "");

function averageWith(material: Material, entering: number, unitCost: number | null) {
  const stock = Number(material.stock);
  if (stock <= 0) return unitCost;
  if (material.averageCost === null || unitCost === null) return null;
  return (stock * Number(material.averageCost) + entering * unitCost) / (stock + entering);
}

function withLine(materials: Material[], line: Line, rate: number | null) {
  const { materialId: id, name, measure, packaging, content, packages, price } = line;
  const known = materials.find((material) => material.id === id);
  const base: Material = known ?? {
    id,
    name,
    measure,
    status: "active",
    stock: "0",
    stockAfterPurchase: null,
    isLow: false,
    version: 1,
    lowStockAt: null,
    averageCost: null,
    stockValue: "0",
    packaging,
    content,
  };
  const entering = Number(content) * Number(packages);
  const average = averageWith(base, entering, rate === null ? null : Number(price) / rate / Number(content));
  const stock = Number(base.stock) + entering;
  const next: Material = {
    ...base,
    stock: exact(stock),
    averageCost: average === null ? null : exact(average),
    stockValue: average === null ? base.stockValue : exact(stock * average),
    packaging,
    content,
  };
  return known ? materials.map((material) => (material.id === id ? next : material)) : [...materials, next];
}

const without = (material: Material, leaving: number): Material => {
  const stock = Math.max(Number(material.stock) - leaving, 0);
  return { ...material, stock: exact(stock), stockValue: exact(stock * Number(material.averageCost ?? 0)) };
};

export function projected(materials: Material[], items: OutboxItem[]): Material[] {
  return items
    .filter(({ refusal }) => refusal === null)
    .reduce((current, item) => {
      if (item.kind === "purchase") {
        const { currency, rate, lines } = item.content;
        const used = currency === "USD" ? 1 : rate === null ? null : Number(rate);
        return lines.reduce((all, line) => withLine(all, line, used), current);
      }
      if (item.kind === "stock-out") {
        const { materialId, quantity } = item.content;
        return current.map((one) => (one.id === materialId ? without(one, Number(quantity)) : one));
      }
      return current;
    }, materials);
}
