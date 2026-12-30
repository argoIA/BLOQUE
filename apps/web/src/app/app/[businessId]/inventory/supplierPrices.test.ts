import type { PriceRecord } from "@bloque/api/types";
import { expect, test } from "vitest";
import { historyByMaterial, risesOf, risesText, supplierTotals } from "./supplierPrices";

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
const today = "2026-12-29";

test("adds up what a supplier was paid", () => {
  const { purchases, paid } = supplierTotals(prices);
  expect(purchases).toBe(3);
  expect(paid).toBeCloseTo(1260);
});

test("compares the latest price with the first one", () => {
  const [garlic] = historyByMaterial(prices, today);
  expect(garlic?.unitCost).toBe("4.6");
  expect(garlic?.since).toEqual({ tone: "up", text: "Subió 21 % desde el 24 nov" });
  expect(historyByMaterial(prices.slice(2), today)[0]?.since).toBeNull();
});

test("counts only the latest prices that rose", () => {
  expect(risesText(risesOf(prices))).toBe("Subió 1 precio");
  expect(risesText(2)).toBe("Subió 2 precios");
  expect(risesOf([{ ...prices[0]!, previousUnitCost: "5" }])).toBe(0);
});
