import { expect, test } from "vitest";
import { money, perMeasure, positive, quantity, typedMoney, typedNumber } from "./amounts";
import { dayName, isDay, shortDay } from "./days";
import { listed, lowerFirst, plain, sameName } from "./text";

const spaced = (text: string) => text.replaceAll("\u00a0", " ");

test.each([
  [1234.56, "USD", "$1.234,56"],
  [-0.05, "USD", "−$0,05"],
  [-0.001, "USD", "$0,00"],
  [43702.3, "VES", "Bs 43.702,30"],
] as const)("money: %s %s", (value, currency, text) => expect(spaced(money(value, currency))).toBe(text));

test.each([
  [100, "kg", "100 kg"],
  [1234.5, "kg", "1.234,5 kg"],
  [0.005, "kg", "0,005 kg"],
  [0, "kg", "0 kg"],
  [1, "unit", "1 unidad"],
  [1000, "unit", "1.000 unidades"],
] as const)("quantity: %s %s", (value, measure, text) => expect(spaced(quantity(value, measure))).toBe(text));

test.each([
  [4.2, "kg", "$4,20/kg"],
  [0.02, "unit", "$0,02/unidad"],
  [0.025, "unit", "$0,025/unidad"],
] as const)("perMeasure: %s %s", (value, measure, text) => expect(perMeasure(value, measure)).toBe(text));

test("what is written in a field can be read back", () => {
  expect(positive(typedMoney(43702.3))).toBe("43702.3");
  expect(positive(typedNumber("1000"))).toBe("1000");
  expect(positive(typedNumber("0.105"))).toBe("0.105");
  expect(positive("0")).toBeUndefined();
});

test("days are named from today", () => {
  expect(dayName("2026-12-29", "2026-12-29")).toBe("Hoy");
  expect(dayName("2026-12-31", "2027-01-01")).toBe("Ayer");
  expect(dayName("2026-12-08", "2026-12-29")).toBe("8 dic");
  expect(shortDay("2025-01-02", "2026-12-29")).toBe("2 ene 2025");
  expect(isDay("2026-02-31")).toBe(false);
  expect(isDay("")).toBe(false);
});

test("names are compared without case, accents or extra spaces", () => {
  expect(plain("  Orégano   Molido ")).toBe("oregano molido");
  expect(sameName("AJO criollo", "ajo  Criollo")).toBe(true);
  expect(listed(["ajo", "cebolla", "sal"])).toBe("ajo, cebolla y sal");
  expect(lowerFirst("Ajo criollo")).toBe("ajo criollo");
});
