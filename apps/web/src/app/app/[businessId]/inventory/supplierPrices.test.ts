import type { PriceRecord } from "@bloque/api/types";
import { expect, test } from "vitest";
import { historyByMaterial, latestChanges, supplierTotals } from "./supplierPrices";

const record = (purchaseId: string, purchasedOn: string, unitCost: string, previousUnitCost: string | null) =>
  ({
    supplierId: "s",
    supplierName: "Agro Mérida",
    materialId: "garlic",
    materialName: "Ajo criollo",
    measure: "kg",
    purchaseId,
    purchasedOn,
    unitCost,
    previousUnitCost,
    isLatest: purchaseId === "c",
    packaging: "sack",
    content: "10",
    packages: "10",
    price: String(Number(unitCost) * 10),
    currency: "USD",
    rate: null,
  }) satisfies PriceRecord;

const prices = [
  record("c", "2026-12-29", "4.6", "4.2"),
  record("b", "2026-12-08", "4.2", "3.8"),
  record("a", "2026-11-24", "3.8", null),
];

test("adds up what a supplier was paid", () => {
  const { purchases, paid } = supplierTotals(prices);
  expect(purchases).toBe(3);
  expect(paid).toBeCloseTo(1260);
});

test("puts the purchases of a material together, the latest first", () => {
  const [garlic] = historyByMaterial([...prices].reverse());
  expect(garlic).toMatchObject({ id: "garlic", name: "Ajo criollo", measure: "kg" });
  expect(garlic?.records[0]?.purchaseId).toBe("c");
});

test("sums up how the latest prices changed", () => {
  const rose = prices[0]!;
  const fell = { ...rose, previousUnitCost: "5" };
  expect(latestChanges(prices)).toEqual([{ tone: "up", text: "Subió 1 precio" }]);
  expect(latestChanges([rose, rose, fell])).toEqual([
    { tone: "up", text: "Subió 2 precios" },
    { tone: "down", text: "Bajó 1 precio" },
  ]);
  expect(latestChanges([{ ...rose, previousUnitCost: null }])).toEqual([{ tone: "same", text: "Sin cambios" }]);
  expect(latestChanges([])).toEqual([{ tone: "same", text: "Sin cambios" }]);
});
