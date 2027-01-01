import type { Material } from "@bloque/api/types";
import { expect, test } from "vitest";
import { checkStockOut, emptyStockOut, stockOutTotals, takenMessage, toStockOut } from "./stockOut";

const garlic: Material = {
  id: "garlic",
  name: "Ajo criollo",
  measure: "kg",
  status: "active",
  stock: "58",
  stockAfterPurchase: "100",
  isLow: false,
  reserved: "0",
  version: 1,
  lowStockAt: null,
  averageCost: "4.2",
  stockValue: "243.6",
  packaging: "sack",
  content: "10",
};
const draft = { ...emptyStockOut("garlic"), amount: "2", reason: "damaged" as const };

test("counts packages by their content", () => {
  const bags = { ...draft, countIn: "packages" as const, amount: "0,3" };
  expect(stockOutTotals(bags, garlic)).toEqual({ leaving: 3, left: 55, cost: 3 * 4.2 });
  expect(toStockOut(bags, garlic, "2026-12-29").quantity).toBe("3");
});

test("keeps decimals exact and whole numbers whole", () => {
  expect(toStockOut({ ...draft, amount: "10" }, garlic, "2026-12-29").quantity).toBe("10");
  expect(toStockOut({ ...draft, amount: "0,1" }, { ...garlic, content: "3" }, "2026-12-29").quantity).toBe("0.1");
});

test("asks for everything it needs", () => {
  expect(checkStockOut(emptyStockOut(""), undefined)).toEqual({
    material: "Elige un insumo.",
    amount: "Escribe un número mayor que cero.",
    reason: "Elige qué pasó.",
  });
  expect(checkStockOut({ ...draft, amount: "80" }, garlic)).toEqual({ amount: "Solo tienes 58\u00a0kg." });
  expect(checkStockOut({ ...draft, reason: "other", note: " " }, garlic)).toEqual({ note: "Escribe qué pasó." });
  expect(checkStockOut({ ...draft, amount: "58" }, garlic)).toEqual({});
});

test("only keeps the note when something else happened", () => {
  const noted = { ...draft, note: " Muestras " };
  expect(toStockOut(noted, garlic, "2026-12-29").note).toBeNull();
  expect(toStockOut({ ...noted, reason: "other" }, garlic, "2026-12-29").note).toBe("Muestras");
});

test("tells what left and how to put it back", () => {
  const message = takenMessage(draft, garlic, 1);
  expect(message.text).toBe("Sacaste 2\u00a0kg de ajo criollo. Perdiste $8,40.");
  expect(message.undo?.effect).toBe("Vas a sumar otra vez al inventario 2\u00a0kg de ajo criollo.");
});
