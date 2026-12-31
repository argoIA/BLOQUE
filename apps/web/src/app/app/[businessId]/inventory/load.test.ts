import type { Material, Supplier } from "@bloque/api/types";
import { expect, test } from "vitest";
import { applyRates, changePayment, pickSupplier } from "./changeLoad";
import { checkEntry, checkLines } from "./checkLoad";
import { emptyLoad, type Line, type Load, newEntry, parseLoad, toPurchase, withEntry } from "./load";
import { openLoad } from "./openLoad";
import { offersOf, priceNote } from "./priceNote";
import { rateFor, type RatesByDay } from "./rates";
import { priceMessages, riseText } from "./savedMessages";
import { similarTo } from "./similarTo";

const today = "2026-12-29";
const rate = (rateOn: string, value: string) => ({ kind: "bcv_usd" as const, rate: value, rateOn, source: "bcv" });
const known: RatesByDay = { [today]: [rate(today, "950.05")], "2026-12-26": [rate("2026-12-26", "940")] };
const garlic: Line = { ...newEntry(), id: "ajo", name: "Ajo criollo", content: "10", price: "42,00", packages: "10" };
const load = (change: Partial<Load> = {}): Load => ({
  ...emptyLoad(today),
  supplier: "Agro Mérida",
  lines: [garlic],
  ...change,
});
const agro = (change: Partial<Supplier> = {}): Supplier => ({
  id: "agro",
  name: "Agro Mérida",
  lastPurchasedOn: "2026-12-08",
  lastCurrency: "USD",
  lastRateKind: null,
  materials: [
    { materialId: "ajo", name: "Ajo criollo", measure: "kg", packaging: "sack", content: "10", priceUsd: "42" },
  ],
  ...change,
});
const material = (change: Partial<Material> = {}) =>
  ({ id: "ajo", name: "Ajo criollo", measure: "kg", status: "active", ...change }) as Material;

test("INV-09: changing the currency converts, and going back recovers the price", () => {
  const inVes = changePayment(load(), { currency: "VES" }, known);
  expect(inVes.lines[0]?.price).toBe("39.902,10");
  expect(changePayment(inVes, { currency: "USD" }, known).lines[0]?.price).toBe("42,00");
});

test("INV-09: another day or rate converts again only what was not touched", () => {
  const inVes = changePayment(load(), { currency: "VES" }, known);
  expect(changePayment(inVes, { day: "2026-12-26" }, known).lines[0]?.price).toBe("39.480,00");
  const touched = { ...inVes, lines: inVes.lines.map((line) => ({ ...line, price: "40.000" })) };
  expect(changePayment(touched, { day: "2026-12-26" }, known).lines[0]?.price).toBe("40.000");
});

test("INV-09: a price waits for a rate that has not arrived", () => {
  const waiting = changePayment(load(), { currency: "VES" }, {});
  expect(waiting.lines[0]?.price).toBe("");
  expect(applyRates(waiting, known).lines[0]?.price).toBe("39.902,10");
});

test("INV-10: without connection the last known rate is used and marked", () => {
  const used = rateFor({ currency: "VES", rateKind: "bcv_usd", customRate: "", day: "2026-12-28" }, {
    ...known,
    "2026-12-28": "unreachable",
  });
  expect(used).toEqual({ value: 940, rateOn: "2026-12-26", isStale: true });
});

test("INV-11: a known supplier brings its materials without quantity", () => {
  const picked = pickSupplier(emptyLoad(today), "agro merida", { suppliers: [agro()], archived: new Set(), today });
  expect(picked).toMatchObject({ step: "lines", load: { lines: [{ id: "ajo", price: "42,00", packages: "" }] } });
  const inVes = agro({ lastCurrency: "VES", lastRateKind: "custom" });
  const paidInVes = pickSupplier(emptyLoad(today), "Agro Mérida", { suppliers: [inVes], archived: new Set(), today });
  expect(paidInVes).toMatchObject({ load: { currency: "VES", rateKind: "custom", lines: [{ price: "" }] } });
  const archived = pickSupplier(emptyLoad(today), "Agro Mérida", { suppliers: [agro()], archived: new Set(["ajo"]), today });
  expect(archived).toMatchObject({ load: { lines: [] } });
});

test("INV-12: a started load does not move to another supplier by itself", () => {
  const shelf = { suppliers: [agro()], archived: new Set<string>(), today };
  expect(pickSupplier(load(), "Finca Tovar", shelf)).toEqual({ step: "swap", next: "Finca Tovar" });
  expect(pickSupplier(load(), "AGRO mérida", shelf)).toMatchObject({ step: "lines", load: { lines: [garlic] } });
  expect(pickSupplier(load(), "Finca Tovar", shelf, true)).toMatchObject({ step: "entry", load: { lines: [] } });
});

test("INV-12: a draft survives and a broken one is ignored", () => {
  const started = load();
  expect(parseLoad(JSON.stringify(started), today)).toEqual(started);
  expect(parseLoad("{", today).lines).toEqual([]);
  expect(parseLoad(JSON.stringify({ id: "x" }), today).lines).toEqual([]);
});

test("INV-07 and INV-02: what is missing or does not match is said", () => {
  const context = { materials: [material()], hasRate: true, today };
  const entry = { ...newEntry(), name: "ajo CRIOLLO", packaging: "pack" as const };
  expect(checkEntry(load({ lines: [], entry, supplier: "" }), true, context)).toEqual({
    supplier: "Escribe el proveedor o carga sin proveedor.",
    name: "Ajo criollo se mide en kilos.",
    content: "Escribe cuántas trae.",
    price: "Escribe un precio mayor que cero.",
    packages: "Escribe la cantidad que llegó.",
  });
  expect(checkEntry(load({ entry: garlic }), false, context)).toEqual({ name: "Ajo criollo ya está en esta lista." });
  expect(checkLines(load({ lines: [{ ...garlic, packages: "" }] }), context).summary).toBe(
    "Escribe cuánto llegó de al menos un insumo.",
  );
  expect(checkLines(load({ day: "2026-12-30", currency: "VES" }), { ...context, hasRate: false }).errors).toEqual({
    day: "Elige hoy o un día anterior.",
    rate: "Escribe la tasa que te cobraron.",
  });
});

test("INV-14: sending again after a failure sends the same", () => {
  const typed = load({ lines: [], entry: { ...garlic, id: "nuevo" } });
  expect(toPurchase(withEntry(typed, undefined))).toEqual(toPurchase(withEntry(typed, undefined)));
  expect(toPurchase(withEntry(typed, "ajo")).lines[0]?.materialId).toBe("ajo");
});

test("a purchase leaves out what did not come, and loose goods have content 1", () => {
  const loose: Line = { ...garlic, id: "sal", name: "Sal", packaging: "loose", content: "", packages: "1.500,5" };
  const purchase = toPurchase(load({ lines: [{ ...garlic, packages: " " }, loose] }));
  expect(purchase.lines).toEqual([
    { materialId: "sal", name: "Sal", measure: "kg", packaging: "loose", content: "1", packages: "1500.5", price: "42" },
  ]);
  expect(purchase).toMatchObject({ rateKind: null, rate: null });
  const custom = load({ currency: "VES", rateKind: "custom", customRate: "1.000,00" });
  expect(toPurchase(custom)).toMatchObject({ rateKind: "custom", rate: "1000" });
});

test("INV-27: a price is compared with the supplier, or with another one", () => {
  const asked = { materialId: "ajo", measure: "kg" as const, unitCost: 4.6, day: today };
  expect(priceNote(offersOf([agro()]), { ...asked, supplier: "Agro Mérida" })?.text).toBe("Subió 10 %. Antes: $4,20/kg");
  expect(priceNote(offersOf([agro()]), { ...asked, supplier: "Finca Tovar" })?.text).toBe("Más caro que Agro Mérida: $4,20/kg");
  expect(priceNote(offersOf([agro()]), { ...asked, supplier: "Agro Mérida", unitCost: 4.2 })?.text).toBe("Mismo precio");
  expect(priceNote(offersOf([agro()]), { ...asked, supplier: "Agro Mérida", day: "2026-12-01" })).toBeNull();
});

test("INV-27: after saving it says what rose and what is earned now", () => {
  const purchase = toPurchase(load({ lines: [{ ...garlic, price: "80" }] }));
  const rise = riseText(purchase, 1, [agro()]);
  expect(rise).toBe("Ajo criollo subió 90 %.\nDe $4,20/kg a $8,00/kg.");
  const drop = { productId: "p", name: "Malla", price: "0.70", previousCost: "0.441", cost: "0.6405", suggestedPrice: "0.9" };
  expect(priceMessages("b", rise, [drop])[0]?.text).toBe(`${rise}\nCon Malla ahora ganas $0,06.\nAntes ganabas $0,26.`);
  expect(priceMessages("b", "", [])).toEqual([]);
});

test("INV-01: a similar name is suggested, an equal one is not", () => {
  expect(similarTo("ajo", [material()])).toHaveLength(1);
  expect(similarTo("AJO criollo", [material()])).toHaveLength(0);
  expect(similarTo("aj", [material()])).toHaveLength(0);
});

test("INV-35: loading from a supplier brings its materials and never drops another load", () => {
  const shelf = { suppliers: [agro(), agro({ id: "sur", name: "Sur" })], archived: new Set<string>(), today };
  const [first, second] = shelf.suppliers;
  expect(openLoad(emptyLoad(today), undefined, shelf).load.supplier).toBe("");
  expect(openLoad(emptyLoad(today), first, shelf).load.lines.map(({ name }) => name)).toEqual(["Ajo criollo"]);
  const kept = load();
  expect(openLoad(kept, second, shelf)).toEqual({ load: kept, swapTo: "Sur" });
  expect(openLoad(kept, first, shelf)).toEqual({ load: kept, swapTo: null });
});
