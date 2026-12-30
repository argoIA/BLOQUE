import type { PurchaseMovement, StockOutMovement } from "@bloque/api/types";
import { expect, test } from "vitest";
import { detailOf, fixLabel, movedQuantity, titleOf, traceOf } from "./movementText";

const today = "2026-12-29";
const person = { firstName: "María", lastName: "López" };
const base = {
  ...person,
  id: "m",
  status: "active" as const,
  version: 1,
  unitCost: "4.2",
  createdAt: "2026-12-22T14:00:00Z",
  lastChange: null,
};
const purchase: PurchaseMovement = {
  ...base,
  kind: "purchase",
  movedOn: "2026-12-22",
  quantity: "100",
  movementValue: "420",
  packaging: "sack",
  content: "10",
  packages: "10",
  price: "42",
  currency: "USD",
  rateKind: null,
  rate: null,
  supplierId: "s",
  supplierName: "Agro Mérida",
};
const out: StockOutMovement = {
  ...base,
  kind: "stock_out",
  movedOn: today,
  quantity: "2",
  movementValue: "8.4",
  reason: "damaged",
  note: null,
};
const line = { materialId: "garlic", packaging: "sack" as const, content: "10", packages: "10", price: "24" };
const before = { supplierName: "Agro Mérida", purchasedOn: "2026-12-22", currency: "USD" as const, rate: null, lines: [line] };
const changed = { ...person, action: "corrected" as const, changedAt: "2026-12-23T15:00:00Z" };

test("describes a purchase and a stock-out", () => {
  expect(titleOf(purchase)).toBe("Compra a Agro Mérida");
  expect(detailOf(purchase, today)).toBe("10 sacos a $42,00 · 22 dic · María López");
  expect(movedQuantity(purchase, "kg")).toBe("+100\u00a0kg");
  expect(titleOf(out)).toBe("Se dañó");
  expect(detailOf(out, today)).toBe("Hoy · María López");
  expect(movedQuantity(out, "kg")).toBe("−2\u00a0kg");
  expect(fixLabel(out, today)).toBe("Corregir salida de hoy: se dañó");
  expect(fixLabel(purchase, today)).toBe("Corregir compra de 22 dic: Agro Mérida");
});

test("shows the rate of a purchase in bolívares", () => {
  const inVes = { ...purchase, currency: "VES" as const, price: "43702.3", rate: "950.05" };
  expect(detailOf(inVes, today)).toContain("10 sacos a Bs\u00a043.702,30 (tasa 950,05)");
});

test("tells who corrected it and what it said before", () => {
  const corrected = { ...purchase, lastChange: { ...changed, before } };
  expect(traceOf(corrected, "garlic", "kg", today)).toBe(
    "Corregido por María López el 23 dic. Antes: 10 sacos a $24,00.",
  );
  const moved = { ...changed, before: { ...before, supplierName: null, purchasedOn: "2026-12-20" } };
  expect(traceOf({ ...purchase, lastChange: moved }, "garlic", "kg", today)).toContain(
    "Antes: 10 sacos a $24,00, sin proveedor, el 20 dic.",
  );
});

test("stays quiet when only another line changed", () => {
  const same = { ...before, lines: [{ ...line, price: "42.0" }] };
  expect(traceOf({ ...purchase, lastChange: { ...changed, before: same } }, "garlic", "kg", today)).toBeNull();
});

test("says a cancelled movement does not count", () => {
  const cancelled = {
    ...out,
    status: "cancelled" as const,
    lastChange: { ...changed, action: "cancelled" as const, changedAt: "2026-12-29T15:00:00Z", before: null },
  };
  expect(traceOf(cancelled, "garlic", "kg", today)).toBe("Anulado por María López hoy. No cuenta en el inventario.");
});

test("tells the quantity a stock-out had", () => {
  const fixed = { ...out, lastChange: { ...changed, before: { quantity: "3" } } };
  expect(traceOf(fixed, "garlic", "kg", today)).toBe("Corregido por María López el 23 dic. Antes: 3\u00a0kg.");
});
