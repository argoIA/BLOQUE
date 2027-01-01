import type { Material, NewPurchase, Product } from "@bloque/api/types";
import { expect, test } from "vitest";
import type { Load } from "../inventory/load";
import type { StockOutDraft } from "../inventory/stockOut";
import { stockedProducts } from "../products/stockedProducts";
import { newItem, type OutboxItem } from "./item";
import { projected } from "./projected";

const garlic: Material = {
  id: "garlic",
  name: "Ajo criollo",
  measure: "kg",
  status: "active",
  stock: "10",
  stockAfterPurchase: "10",
  isLow: false,
  reserved: "0",
  version: 1,
  lowStockAt: null,
  averageCost: "4",
  stockValue: "40",
  packaging: "sack",
  content: "10",
};
const line = { materialId: "garlic", name: "Ajo criollo", measure: "kg", packaging: "sack", content: "10", packages: "1", price: "60" } as const;
const purchase = (change: Partial<NewPurchase>) =>
  newItem("o", "", {
    kind: "purchase",
    content: { id: "p", purchasedOn: "2026-12-30", supplierName: null, currency: "USD", rateKind: null, rate: null, lines: [line], ...change },
    draft: {} as Load,
  }, 1);
const taken = newItem("o", "", {
  kind: "stock-out",
  content: { id: "s", materialId: "garlic", quantity: "4", reason: "damaged", note: null, takenOn: "2026-12-30" },
  draft: {} as StockOutDraft,
}, 2);

const stock = { materials: [garlic], saved: [] as string[], at: 100 };
const queue = { items: [] as OutboxItem[], sent: [], held: null };

test("INV-32: what is waiting counts and is told apart", () => {
  expect(projected(stock, { ...queue, items: [taken] })).toMatchObject([
    { stock: "6", leaving: 4, coming: 0, averageCost: "4", stockValue: "24", isCostLate: false, isLow: false },
  ]);
});

test("INV-32: a purchase adds to the stock, and the cost stays as it was confirmed", () => {
  expect(projected(stock, { ...queue, items: [purchase({}), taken] })).toMatchObject([
    { stock: "16", coming: 10, leaving: 4, averageCost: "4", stockValue: "24", isCostLate: true },
  ]);
});

test("INV-32: a material that is still waiting is listed and can already be used", () => {
  const lines = [{ ...line, materialId: "onion", name: "Cebolla" }];
  const [, onion] = projected(stock, { ...queue, items: [purchase({ lines, supplierName: "Agro" })] });

  expect(onion).toMatchObject({ stock: "10", averageCost: "6", stockValue: "60", isNew: true, supplierName: "Agro" });
});

test("INV-32: with an official rate the cost of something new is unknown until it is sent", () => {
  const lines = [{ ...line, materialId: "onion", name: "Cebolla" }];
  const waiting = purchase({ lines, currency: "VES", rateKind: "bcv_usd" });

  expect(projected(stock, { ...queue, items: [waiting] })[1]).toMatchObject({ averageCost: null, isCostLate: true });
});

test("INV-32: a refused change does not count", () => {
  const refused = { ...taken, refusal: { code: "not_enough_stock", details: null } };
  expect(projected(stock, { ...queue, items: [refused] })).toMatchObject([{ stock: "10", isProjected: false }]);
});

test("INV-32: what was sent counts once, before and after the data is read again", () => {
  const sent = [{ item: taken, savedAt: 200 }];

  expect(projected(stock, { ...queue, items: [taken], sent })).toMatchObject([{ stock: "6", leaving: 0 }]);
  expect(projected(stock, { ...queue, sent })).toMatchObject([{ stock: "6", leaving: 0 }]);
  expect(projected({ ...stock, at: 300 }, { ...queue, sent })).toMatchObject([{ stock: "10" }]);
});

test("INV-32: a change whose answer was lost is not counted twice", () => {
  expect(projected({ ...stock, saved: ["s"] }, { ...queue, items: [taken] })).toMatchObject([{ stock: "10" }]);
});

test("INV-32: the form being saved does not count itself", () => {
  expect(projected(stock, { ...queue, items: [taken], held: "s" })).toMatchObject([{ stock: "10" }]);
});

test("INV-24: a low stock is noticed with what is waiting", () => {
  const most = { ...taken, content: { ...taken.content, quantity: "8" } } as OutboxItem;
  expect(projected(stock, { ...queue, items: [most] })).toMatchObject([{ stock: "2", isLow: true }]);
});

test("INV-01: something new with the name of a known material adds to it", () => {
  const lines = [{ ...line, materialId: "other", name: "AJO CRIOLLO" }];
  const out = { ...taken, content: { ...taken.content, materialId: "other" } } as OutboxItem;

  expect(projected(stock, { ...queue, items: [purchase({ lines }), out] })).toMatchObject([{ id: "garlic", stock: "16" }]);
});

test("PROD-06: a product knows if there is enough with what is waiting", () => {
  const product = { enoughForOne: true, materials: [{ materialId: "garlic", quantity: "7" }] } as Product;
  const enough = (items: OutboxItem[]) => stockedProducts([product], projected(stock, { ...queue, items }))[0];

  expect(enough([])?.enoughForOne).toBe(true);
  expect(enough([taken])?.enoughForOne).toBe(false);
  expect(enough([taken, purchase({})])).toMatchObject({ enoughForOne: true, isCostLate: true });
});
