import type { Material, NewPurchase } from "@bloque/api/types";
import { expect, test } from "vitest";
import type { Load } from "../inventory/load";
import type { StockOutDraft } from "../inventory/stockOut";
import { newItem } from "./item";
import { projected } from "./projected";

const garlic: Material = {
  id: "garlic",
  name: "Ajo criollo",
  measure: "kg",
  status: "active",
  stock: "10",
  stockAfterPurchase: "10",
  isLow: false,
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

test("INV-32: the forms count what is waiting to be sent", () => {
  expect(projected([garlic], [purchase({}), taken])).toMatchObject([{ stock: "16", averageCost: "5" }]);
});

test("INV-32: a material that is still waiting can already be used", () => {
  const lines = [{ ...line, materialId: "onion", name: "Cebolla" }];

  expect(projected([garlic], [purchase({ lines })])).toMatchObject([garlic, { id: "onion", stock: "10", averageCost: "6" }]);
});

test("INV-32: with an official rate the cost is unknown until it is sent", () => {
  const waiting = purchase({ currency: "VES", rateKind: "bcv_usd" });

  expect(projected([garlic], [waiting])).toMatchObject([{ stock: "20", averageCost: null }]);
});

test("INV-32: a refused change does not count", () => {
  expect(projected([garlic], [{ ...taken, refusal: { code: "not_enough_stock", details: null } }])).toEqual([garlic]);
});
