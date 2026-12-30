import type { Purchase } from "@bloque/api/types";
import { expect, test } from "vitest";
import { changesOf, checkCorrection, loadFrom, ratesOf, toCorrection } from "./correction";
import { effectText } from "./effectText";
import { stockProblem } from "./refusals";

const line = { packaging: "sack" as const, removed: false, measure: "kg" as const };
const purchase: Purchase = {
  id: "p",
  version: 3,
  status: "active",
  purchasedOn: "2026-12-22",
  supplierId: "s",
  supplierName: "Agro Mérida",
  currency: "USD",
  rateKind: null,
  rate: null,
  rateOn: null,
  lines: [
    { ...line, materialId: "garlic", name: "Ajo criollo", content: "10", packages: "10", price: "42" },
    { ...line, materialId: "onion", name: "Cebolla blanca", content: "20", packages: "6", price: "14.123456" },
    { ...line, materialId: "old", name: "Papa", content: "20", packages: "6", price: "14", removed: true },
  ],
};
const today = "2026-12-29";

test("reads a purchase and writes it back the same", () => {
  expect(toCorrection(loadFrom(purchase), 3)).toEqual({
    version: 3,
    purchasedOn: "2026-12-22",
    supplierName: "Agro Mérida",
    currency: "USD",
    rateKind: null,
    rate: null,
    lines: [
      { materialId: "garlic", packaging: "sack", content: "10", packages: "10", price: "42" },
      { materialId: "onion", packaging: "sack", content: "20", packages: "6", price: "14.123456" },
    ],
  });
});

test("keeps the rate of a purchase in bolívares", () => {
  const custom = { ...purchase, currency: "VES" as const, rateKind: "custom" as const, rate: "950.1234" };
  expect(toCorrection(loadFrom(custom), 3).rate).toBe("950.1234");
  const official = { ...custom, rateKind: "bcv_usd" as const, rateOn: "2026-12-21" };
  expect(toCorrection(loadFrom(official), 3).rate).toBeNull();
  expect(ratesOf(official)["2026-12-22"]).toMatchObject([{ kind: "bcv_usd", rate: "950.1234" }]);
});

test("an empty supplier leaves the purchase without one", () => {
  expect(toCorrection({ ...loadFrom(purchase), supplier: " " }, 3).supplierName).toBeNull();
});

test("asks to cancel instead of leaving it empty", () => {
  const load = loadFrom(purchase);
  expect(checkCorrection({ ...load, lines: [] }, "compra", true, today).summary).toBe(
    "Para quitarlo todo, anula la compra.",
  );
  const wrong = { ...load, lines: [{ ...load.lines[0]!, packages: "", content: "0" }] };
  expect(Object.keys(checkCorrection(wrong, "compra", true, today).errors)).toEqual([
    "packages:garlic",
    "content:garlic",
  ]);
});

test("tells what a correction and a cancellation do to the stock", () => {
  const after = toCorrection(loadFrom(purchase), 3);
  after.lines[0]!.packages = "7";
  expect(effectText(changesOf(purchase, after))).toBe("Vas a quitar del inventario 30\u00a0kg de ajo criollo.");
  expect(effectText(changesOf(purchase, null))).toBe(
    "Vas a quitar del inventario 100\u00a0kg de ajo criollo y 120\u00a0kg de cebolla blanca.",
  );
});

test("explains why the stock does not allow it", () => {
  const details = { materialId: "g", name: "Ajo criollo", measure: "kg", available: "0", gone: "44", shortOn: "2026-12-23" };
  const ending = "No pueden entrar menos.";
  expect(stockProblem({ ...details, reason: "already_out" }, { today, ending })).toBe(
    "De ajo criollo ya salieron 44\u00a0kg. No pueden entrar menos.",
  );
  expect(stockProblem({ ...details, reason: "not_yet" }, { today, movesDay: true, ending })).toBe(
    "El 23 dic ya habías sacado ajo criollo de aquí. Elige una fecha anterior.",
  );
});
