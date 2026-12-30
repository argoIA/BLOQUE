import type { CostRise, Measure, NewPurchase, Supplier } from "@bloque/api/types";
import { money, perMeasure, quantity } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import type { Message } from "../notice";
import { type Change, effectText } from "./effectText";
import { offersOf, priceNote } from "./priceNote";

type Line = NewPurchase["lines"][number];

const amountOf = ({ content, packages, measure }: Line) => quantity(Number(content) * Number(packages), measure);
const amountsOf = (lines: Line[]) => lines.map((line) => `${amountOf(line)} de ${lowerFirst(line.name)}`);

export function enteredText(lines: Line[]) {
  if (lines.length > 3) return `Entraron ${lines.length} insumos.`;
  return lines.length === 1 ? `Entraron ${amountsOf(lines)[0]}.` : ["Entraron:", ...amountsOf(lines)].join("\n");
}

const removalOf = ({ name, measure, content, packages }: Line): Change => ({
  name,
  measure,
  by: -Number(content) * Number(packages),
});
export const removedText = (lines: Line[]) => effectText(lines.map(removalOf));

export const leftText = (stock: string, measure: Measure) =>
  `${Number(stock) === 1 ? "Ahora queda" : "Ahora quedan"} ${quantity(Number(stock), measure)}.`;

const usdPerMeasure = ({ price, content }: Line, rate: number) => Number(price) / rate / Number(content);

export function riseText({ lines, supplierName, purchasedOn }: NewPurchase, rate: number, suppliers: Supplier[]) {
  const rises = lines.flatMap((line) => {
    const { materialId, measure, name } = line;
    const unitCost = usdPerMeasure(line, rate);
    const note = priceNote(offersOf(suppliers), { supplier: supplierName ?? "", materialId, measure, unitCost, day: purchasedOn });
    return note?.isOwn && note.tone === "up" ? [{ name, measure, unitCost, note }] : [];
  });
  const [first, ...others] = rises;
  if (!first) return "";
  if (others.length === 0) {
    const { name, measure, unitCost, note } = first;
    return `${name} subió ${note.percent} %.\nDe ${perMeasure(note.before, measure)} a ${perMeasure(unitCost, measure)}.`;
  }
  const each = rises.map(({ name, note }) => `${name}: ${note.percent} %`);
  return [`${supplierName} subió ${rises.length} insumos:`, ...each].join("\n");
}

const gain = (value: number, ways: [string, string]) => `${value < 0 ? ways[1] : ways[0]} ${money(Math.abs(value))}`;

export type CostChange = Omit<CostRise, "suggestedPrice">;

export const worseProducts = (costRises: CostChange[]) =>
  costRises.filter(({ cost, previousCost }) => Number(cost) - Number(previousCost) >= 0.005);

function dropText(drops: CostChange[]) {
  const [first, ...others] = drops;
  if (!first) return "";
  if (others.length > 0) return `Ganas menos con ${drops.length} productos. Revisa sus precios en Productos.`;
  const { name, price, cost, previousCost } = first;
  const now = gain(Number(price) - Number(cost), ["ganas", "pierdes"]);
  const before = gain(Number(price) - Number(previousCost), ["ganabas", "perdías"]);
  return `Con ${name} ahora ${now}.\nAntes ${before}.`;
}

export function priceMessages(businessId: string, rise: string, costRises: CostChange[]): Message[] {
  const drops = worseProducts(costRises);
  const text = [rise, dropText(drops)].filter(Boolean).join("\n");
  if (!text) return [];

  const products = `/app/${businessId}/products`;
  const [worse, ...others] = drops;
  const link =
    worse &&
    (others.length > 0
      ? { href: products, label: "Ver productos" }
      : { href: `${products}/${worse.productId}?was=${worse.previousCost}`, label: "Revisar precio" });
  return [{ tone: "warning", title: rise ? "Te subieron el precio." : "Cambió tu ganancia.", text, link }];
}
