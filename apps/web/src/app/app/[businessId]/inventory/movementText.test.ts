import type { PurchaseMovement, StockOutMovement } from "@bloque/api/types";
import { expect, test } from "vitest";
import { detailsOf, lookOf, movementLabel, movedQuantity, titleOf, traceLines } from "./movementText";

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
  expect(detailsOf(purchase, today)).toEqual([
    { name: "Compra", lines: ["10 sacos a $42,00"] },
    { name: "Fecha", lines: ["22 dic"] },
    { name: "Registró", lines: ["María López"] },
  ]);
  expect(movedQuantity(purchase, "kg")).toBe("+100\u00a0kg");
  expect(titleOf(out)).toBe("Se dañó");
  expect(detailsOf(out, today).map(({ lines }) => lines)).toEqual([["Hoy"], ["María López"]]);
  expect(movedQuantity(out, "kg")).toBe("−2\u00a0kg");
  expect(movementLabel("Corregir", out, today)).toBe("Corregir salida de hoy: se dañó");
  expect(movementLabel("Corregir", purchase, today)).toBe("Corregir compra de 22 dic: Agro Mérida");
});

test("gives each movement its icon, name and detail", () => {
  expect(lookOf(purchase)).toMatchObject({ icon: "box", name: "Compra", detail: "Agro Mérida" });
  expect(lookOf({ ...purchase, supplierName: null })).toMatchObject({ name: "Carga", detail: "Sin proveedor" });
  expect(lookOf({ ...purchase, status: "cancelled" })).toMatchObject({ name: "Compra anulada", detail: "Agro Mérida" });
  expect(lookOf(out)).toMatchObject({ icon: "alert-warning", name: "Se dañó", detail: "Por María López" });
  expect(lookOf({ ...out, status: "cancelled" }).name).toBe("Salida anulada");
  expect(detailsOf({ ...out, note: "Llovió" }, today).at(-1)).toEqual({ name: "Nota", lines: ["Llovió"] });
});

test("shows the rate of a purchase in bolívares", () => {
  const inVes = { ...purchase, currency: "VES" as const, price: "43702.3", rate: "950.05" };
  expect(detailsOf(inVes, today)[0]?.lines).toEqual([
    "10 sacos a Bs\u00a043.702,30",
    "Tasa: Bs\u00a0950,05 por dólar",
  ]);
});

test("tells who corrected it and what it said before", () => {
  const corrected = { ...purchase, lastChange: { ...changed, before } };
  expect(traceLines(corrected, "garlic", "kg", today)).toEqual([
    "Corregido por María López el 23 dic",
    "Antes: 10 sacos a $24,00",
  ]);
  const moved = { ...changed, before: { ...before, supplierName: null, purchasedOn: "2026-12-20" } };
  expect(traceLines({ ...purchase, lastChange: moved }, "garlic", "kg", today)).toEqual([
    "Corregido por María López el 23 dic",
    "Antes: 10 sacos a $24,00",
    "Antes: sin proveedor",
    "Antes: 20 dic",
  ]);
});

test("stays quiet when only another line changed", () => {
  const same = { ...before, lines: [{ ...line, price: "42.0" }] };
  expect(traceLines({ ...purchase, lastChange: { ...changed, before: same } }, "garlic", "kg", today)).toEqual([]);
});

test("says a cancelled movement does not count", () => {
  const cancelled = {
    ...out,
    status: "cancelled" as const,
    lastChange: { ...changed, action: "cancelled" as const, changedAt: "2026-12-29T15:00:00Z", before: null },
  };
  expect(traceLines(cancelled, "garlic", "kg", today)).toEqual([
    "Anulado por María López hoy",
    "No cuenta en el inventario",
  ]);
});

test("tells the quantity a stock-out had", () => {
  const fixed = { ...out, lastChange: { ...changed, before: { quantity: "3" } } };
  expect(traceLines(fixed, "garlic", "kg", today)).toEqual([
    "Corregido por María López el 23 dic",
    "Antes: 3\u00a0kg",
  ]);
});
