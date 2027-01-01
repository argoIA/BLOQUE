import type { Material } from "@bloque/api/types";
import { sameName } from "@/lib/text";
import { lowLimit } from "../inventory/lowText";
import type { OutboxItem, Sent } from "./item";

export type StockData = { materials: Material[]; saved: string[]; at: number };
export type Queue = { items: OutboxItem[]; sent: Sent[]; held: string | null };
export type Stocked = Material & {
  coming: number;
  leaving: number;
  isNew: boolean;
  isProjected: boolean;
  isCostLate: boolean;
  supplierName: string | null;
};

type Purchase = Extract<OutboxItem, { kind: "purchase" }>["content"];
type Line = Purchase["lines"][number];

const exact = (value: number) => value.toFixed(6).replace(/\.?0+$/, "");

const settled = (material: Material): Stocked => ({
  ...material,
  coming: 0,
  leaving: 0,
  isNew: false,
  isProjected: false,
  isCostLate: false,
  supplierName: null,
});

const fresh = ({ materialId: id, name, measure, packaging, content }: Line, supplierName: string | null): Stocked => ({
  ...settled({
    id,
    name,
    measure,
    packaging,
    content,
    status: "active",
    stock: "0",
    stockAfterPurchase: null,
    isLow: false,
    reserved: "0",
    version: 1,
    lowStockAt: null,
    averageCost: null,
    stockValue: "0",
  }),
  isNew: true,
  supplierName,
});

function costWith(material: Stocked, entering: number, unitCost: number | null) {
  const { stock, averageCost, isNew, isCostLate } = material;
  const isFirst = averageCost === null && !isCostLate;
  if (unitCost === null || isCostLate || (!isFirst && !isNew)) return { averageCost, isCostLate: true };
  const left = Number(stock);
  const average = (left * Number(averageCost ?? 0) + entering * unitCost) / (left + entering);
  return { averageCost: exact(average), isCostLate: false };
}

function enter(material: Stocked, line: Line, rate: number | null, isWaiting: boolean): Stocked {
  const { packaging, content, packages, price } = line;
  const entering = Number(content) * Number(packages);
  const cost = costWith(material, entering, rate === null ? null : Number(price) / rate / Number(content));
  const stock = exact(Number(material.stock) + entering);
  return {
    ...material,
    ...cost,
    status: "active",
    stock,
    stockAfterPurchase: stock,
    stockValue: cost.isCostLate ? material.stockValue : exact(Number(stock) * Number(cost.averageCost)),
    packaging,
    content,
    isProjected: true,
    coming: material.coming + (isWaiting ? entering : 0),
  };
}

function leave(material: Stocked, leaving: number, isWaiting: boolean): Stocked {
  const value = Number(material.stockValue) - leaving * Number(material.averageCost ?? 0);
  return {
    ...material,
    stock: exact(Math.max(Number(material.stock) - leaving, 0)),
    stockValue: exact(Math.max(value, 0)),
    isProjected: true,
    leaving: material.leaving + (isWaiting ? leaving : 0),
  };
}

const rateOf = ({ currency, rate }: Purchase) => (currency === "USD" ? 1 : rate === null ? null : Number(rate));

export function projected({ materials, saved, at }: StockData, { items, sent, held }: Queue): Stocked[] {
  const known = new Set(saved);
  const waiting = items.filter(({ refusal }) => refusal === null);
  const arrived = sent.filter(({ savedAt }) => savedAt > at).map(({ item }) => item);
  const arrivedIds = new Set(sent.map(({ item }) => item.id));
  const changes = [...arrived, ...waiting.filter(({ id }) => !arrivedIds.has(id))].filter(
    ({ id }) => id !== held && !known.has(id),
  );
  const all = materials.map(settled);
  const aliases = new Map<string, string>();

  function update(id: string, next: (material: Stocked) => Stocked) {
    const index = all.findIndex((material) => material.id === (aliases.get(id) ?? id));
    const found = all[index];
    if (found) all[index] = next(found);
  }

  for (const item of changes) {
    const isWaiting = !arrivedIds.has(item.id);
    if (item.kind === "stock-out") {
      update(item.content.materialId, (material) => leave(material, Number(item.content.quantity), isWaiting));
    }
    if (item.kind !== "purchase") continue;
    for (const line of item.content.lines) {
      const same = all.find(({ id }) => id === line.materialId) ?? all.find(({ name }) => sameName(name, line.name));
      if (!same) all.push(fresh(line, item.content.supplierName));
      else if (same.id !== line.materialId) aliases.set(line.materialId, same.id);
      update(line.materialId, (material) => enter(material, line, rateOf(item.content), isWaiting));
    }
  }

  return all.map((material) =>
    material.isProjected ? { ...material, isLow: Number(material.stock) <= lowLimit(material) } : material,
  );
}
