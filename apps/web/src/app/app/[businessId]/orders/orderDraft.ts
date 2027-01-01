import type { OrderDetail, OrderLines } from "@bloque/api/types";
import { money } from "@/lib/amounts";
import type { Errors } from "../inventory/checkLoad";

export type DraftLine = { productId: string; amount: string };
export type OrderDraft = { lines: DraftLine[] };
export type Sellable = { id: string; name: string; price: string; available: number | null };

export const keyOf = (productId: string) => `amount:${productId}`;
export const totalOf = (amount: string, price: string) => (Number(amount) * Math.round(Number(price) * 100)) / 100;

export function parseOrder(saved: string | null): OrderDraft | null {
  try {
    const draft = saved && (JSON.parse(saved) as OrderDraft);
    if (!draft || !Array.isArray(draft.lines)) return null;
    return draft.lines.every(({ productId, amount }) => typeof productId === "string" && /^\d{0,7}$/.test(amount))
      ? { lines: draft.lines.map(({ productId, amount }) => ({ productId, amount })) }
      : null;
  } catch {
    return null;
  }
}

export const draftFrom = (lines: { productId: string; quantity: number }[]): OrderDraft => ({
  lines: lines.map(({ productId, quantity }) => ({ productId, amount: String(quantity) })),
});

export const onlySold = ({ lines }: OrderDraft, products: Sellable[]): OrderDraft => ({
  lines: lines.filter(({ productId }) => products.some(({ id }) => id === productId)),
});

export function rowsOf({ lines }: OrderDraft, products: Sellable[]) {
  return lines.flatMap((line) => {
    const product = products.find(({ id }) => id === line.productId);
    return product ? [{ ...line, product, total: totalOf(line.amount, product.price) }] : [];
  });
}

export type OrderRow = ReturnType<typeof rowsOf>[number];

export const sumRows = (rows: { total: number }[]) =>
  rows.reduce((sum, { total }) => sum + Math.round(total * 100), 0) / 100;

const enoughText = (max: number) => (max > 0 ? `Solo alcanza para ${max}.` : "No queda para vender.");

export function checkOrder(rows: OrderRow[]): Errors {
  return Object.fromEntries(
    rows.flatMap(({ productId, amount, product: { available } }) => {
      if (Number(amount) < 1) return [[keyOf(productId), "Escribe cuántos lleva."]];
      return available !== null && Number(amount) > available ? [[keyOf(productId), enoughText(available)]] : [];
    }),
  );
}

export const toLines = (rows: OrderRow[]): OrderLines =>
  rows.map(({ productId, amount, product }) => ({ productId, quantity: Number(amount), price: product.price }));

type Short = { lines: { productId: string; name: string; max: string | number }[] };
type Changed = { lines: { productId: string; name: string; price: string }[] };

export const shortErrors = (details: unknown): Errors =>
  Object.fromEntries((details as Short).lines.map(({ productId, max }) => [keyOf(productId), enoughText(Number(max))]));

export const shortText = (details: unknown) =>
  (details as Short).lines
    .map(({ name, max }) => (Number(max) > 0 ? `${name}: solo alcanza para ${Number(max)}.` : `${name}: no queda.`))
    .join("\n");

export const newPrices = (details: unknown) =>
  (details as Changed).lines.map(({ productId: id, price }) => ({ id, price }));

export const priceText = (details: unknown) =>
  (details as Changed).lines.map(({ name, price }) => `${name} ahora vale ${money(Number(price))}.`).join("\n");

export function sellableFor(products: Sellable[], { lines }: Pick<OrderDetail, "lines">): Sellable[] {
  const kept = lines.map(({ productId, name, price, quantity }) => {
    const available = products.find(({ id }) => id === productId)?.available;
    return { id: productId, name, price, available: typeof available === "number" ? available + quantity : null };
  });
  return [...kept, ...products.filter(({ id }) => !kept.some((line) => line.id === id))];
}
