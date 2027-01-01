import type { Product } from "@bloque/api/types";
import { expect, test } from "vitest";
import {
  checkProduct,
  costLines,
  draftOf,
  gramsToKilos,
  hasChanged,
  parseProduct,
  priceToKeepGain,
  productCost,
  toContent,
  totalCost,
  type Use,
} from "./product";

const garlic = { id: "garlic", name: "Ajo", averageCost: "4.2" };
const mesh = { id: "mesh", name: "Malla", averageCost: "0.02" };
const use = (change: Partial<Use> = {}): Use => ({ key: "a", materialId: "garlic", amount: "105", unit: "g", ...change });
const cost = (...given: Parameters<typeof costLines>) => totalCost(costLines(...given));
const material = { materialId: "garlic", name: "Ajo", measure: "kg" as const, suppliers: [] };
const product: Product = {
  id: "p",
  name: "Malla de ajo 100 g",
  price: "0.7",
  status: "active",
  enoughForOne: true,
  available: 10,
  version: 1,
  cost: "0.441",
  materials: [{ ...material, quantity: "0.105", cost: "0.441" }],
};

test("turns grams into kilos without losing digits", () => {
  expect(["105", "1", "1500", "0.5", "1000", "12.345"].map(gramsToKilos)).toEqual([
    "0.105",
    "0.001",
    "1.5",
    "0.0005",
    "1",
    "0.012345",
  ]);
  expect(gramsToKilos("100000")).toBe("100");
});

test("a saved product opens as it was written", () => {
  const draft = draftOf(product);
  expect(draft.uses[0]).toMatchObject({ amount: "105", unit: "g" });
  expect(draft.price).toBe("0,70");
  expect(toContent(draft)).toEqual({
    name: product.name,
    price: "0.7",
    materials: [{ materialId: "garlic", quantity: "0.105" }],
  });
});

test("says what is missing", () => {
  const uses = [use({ amount: "0" }), use({ key: "b", materialId: "" }), use({ key: "c", materialId: "gone" })];
  expect(checkProduct({ name: " ", price: "0", uses }, [garlic])).toEqual({
    name: "Escribe el nombre del producto.",
    "amount:a": "Escribe la cantidad.",
    "material:b": "Elige un insumo.",
    "material:c": "Elige un insumo.",
    price: "Escribe un precio mayor que cero.",
  });
  expect(checkProduct({ name: "Malla", price: "0,70", uses: [use()] }, [garlic])).toEqual({});
});

test("adds up what it costs", () => {
  const meshUse = use({ key: "b", materialId: "mesh", amount: "1", unit: "unit" });
  expect(cost([use(), meshUse], [garlic, mesh])).toBeCloseTo(0.461);
  expect(cost([use({ amount: "" })], [garlic])).toBeNull();
  expect(cost([use(), meshUse], [garlic, { ...mesh, averageCost: null }])).toBeNull();
});

test("tells what each material adds to the cost", () => {
  const meshUse = use({ key: "b", materialId: "mesh", amount: "1", unit: "unit" });
  const unfinished = use({ key: "c", materialId: "mesh", amount: "" });
  const unchosen = use({ key: "d", materialId: "" });
  expect(costLines([use(), meshUse, unfinished, unchosen], [garlic, mesh])).toEqual([
    { key: "a", name: "Ajo", amount: "105\u00a0g", cost: expect.closeTo(0.441) },
    { key: "b", name: "Malla", amount: "1 unidad", cost: 0.02 },
    { key: "c", name: "Malla", amount: null, cost: null },
  ]);
  expect(costLines([use()], [{ ...garlic, averageCost: null }])).toMatchObject([{ amount: "105\u00a0g", cost: null }]);
});

test("does not show half a cost", () => {
  expect(productCost(product)).toBe(0.441);
  const unknown = { ...material, quantity: "1", cost: null };
  expect(productCost({ ...product, materials: [...product.materials, unknown] })).toBeNull();
});

test("proposes the price that keeps the gain, rounded up", () => {
  expect(priceToKeepGain("0.7", 0.441, 0.637, "0,70")).toMatchObject({ price: 0.9 });
  expect(priceToKeepGain("0.7", 0.441, 0.637, "0,90")).toBeNull();
  expect(priceToKeepGain("0.4", 0.441, 0.637, "0,40")).toBeNull();
  expect(priceToKeepGain("0.7", 0.637, 0.441, "0,70")).toBeNull();
});

test("recovers an unfinished product and ignores empty or broken ones", () => {
  const draft = { name: "Malla", price: "", uses: [use({ amount: "" })] };
  expect(parseProduct(JSON.stringify(draft))).toEqual(draft);
  expect(parseProduct(JSON.stringify({ ...draft, name: "" }))).toBeNull();
  expect(parseProduct(JSON.stringify({ name: "Malla" }))).toBeNull();
  expect(parseProduct("{")).toBeNull();
  expect(parseProduct(null)).toBeNull();
});

test("knows whether an edited product differs from the saved one", () => {
  const draft = draftOf(product);
  expect(hasChanged(draft, product)).toBe(false);
  expect(hasChanged({ ...draft, price: "0,80" }, product)).toBe(true);
});
