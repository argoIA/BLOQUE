import type { Material, Product } from "@bloque/api/types";
import { count, positive, positiveNumber, quantity, typedMoney, typedNumber } from "@/lib/amounts";

export type Unit = "g" | "kg" | "unit";
export type Use = { key: string; materialId: string; amount: string; unit: Unit };
export type ProductDraft = { name: string; price: string; uses: Use[] };
export type CostLine = { key: string; name: string; amount: string | null; cost: number | null };
type Priced = Pick<Material, "id" | "averageCost">;

const GRAMS = 1000;

export function gramsToKilos(grams: string) {
  const [whole = "", decimals = ""] = grams.split(".");
  const digits = whole.padStart(4, "0");
  const kilos = `${digits.slice(0, -3)}.${digits.slice(-3)}${decimals}`;
  return kilos.replace(/\.?0+$/, "");
}

const toQuantity = ({ amount, unit }: Use) => {
  const typed = positive(amount, unit === "g" ? 3 : 6);
  return typed && unit === "g" ? gramsToKilos(typed) : typed;
};

const unitFor = (measure: Material["measure"], unit: Unit): Unit => {
  if (measure === "unit") return "unit";
  return unit === "unit" ? "g" : unit;
};

export const newUse = (material?: Material): Use => ({
  key: crypto.randomUUID(),
  materialId: material?.id ?? "",
  amount: "",
  unit: material?.measure === "unit" ? "unit" : "g",
});

export const withMaterial = (use: Use, material: Material): Use => ({
  ...use,
  materialId: material.id,
  unit: unitFor(material.measure, use.unit),
});

export const emptyProduct = (materials: Material[]): ProductDraft => ({
  name: "",
  price: "",
  uses: [newUse(materials.length === 1 ? materials[0] : undefined)],
});

export const isProductStarted = ({ name, price, uses }: ProductDraft) =>
  [name, price, ...uses.map(({ amount }) => amount)].some((text) => text.trim() !== "") || uses.length > 1;

export function parseProduct(saved: string | null): ProductDraft | null {
  try {
    const draft = saved && (JSON.parse(saved) as ProductDraft);
    const isWhole = draft && typeof draft.name === "string" && typeof draft.price === "string" && Array.isArray(draft.uses);
    return isWhole && draft.uses.length > 0 && isProductStarted(draft) ? draft : null;
  } catch {
    return null;
  }
}

export const draftOf = ({ name, price, materials }: Product): ProductDraft => ({
  name,
  price: typedMoney(Number(price)),
  uses: materials.map(({ materialId, measure, quantity }) => {
    const inGrams = measure === "kg" && Number(quantity) < 1;
    const amount = inGrams ? (Number(quantity) * GRAMS).toFixed(3) : quantity;
    return {
      key: materialId,
      materialId,
      amount: typedNumber(amount),
      unit: measure === "unit" ? "unit" : inGrams ? "g" : "kg",
    };
  }),
});

export function checkProduct({ name, price, uses }: ProductDraft, materials: Priced[]) {
  const found = uses.flatMap((use) => {
    if (!materials.some(({ id }) => id === use.materialId)) return [[`material:${use.key}`, "Elige un insumo."]];
    return toQuantity(use) ? [] : [[`amount:${use.key}`, "Escribe la cantidad."]];
  });

  return {
    ...(!name.trim() && { name: "Escribe el nombre del producto." }),
    ...Object.fromEntries(found),
    ...(!positive(price, 2) && { price: "Escribe un precio mayor que cero." }),
  } as Partial<Record<string, string>>;
}

export const toContent = ({ name, price, uses }: ProductDraft) => ({
  name: name.trim(),
  price: positive(price, 2) ?? "",
  materials: uses.map((use) => ({ materialId: use.materialId, quantity: toQuantity(use) ?? "" })),
});

export const hasChanged = (draft: ProductDraft, product: Product) =>
  JSON.stringify(toContent(draft)) !== JSON.stringify(toContent(draftOf(product)));

const amountText = ({ amount, unit }: Use) =>
  unit === "g" ? `${count(positiveNumber(amount))}\u00a0g` : quantity(positiveNumber(amount), unit);

export const costLines = (uses: Use[], materials: (Priced & Pick<Material, "name">)[]): CostLine[] =>
  uses.flatMap((use) => {
    const material = materials.find(({ id }) => id === use.materialId);
    if (!material) return [];
    const needed = toQuantity(use);
    const cost = needed && material.averageCost !== null ? Number(needed) * Number(material.averageCost) : null;
    return [{ key: use.key, name: material.name, amount: needed ? amountText(use) : null, cost }];
  });

export function totalCost(lines: CostLine[]): number | null {
  const costs = lines.filter(({ amount }) => amount !== null).map(({ cost }) => cost);
  if (costs.length === 0 || costs.includes(null)) return null;
  return costs.reduce<number>((sum, cost) => sum + (cost ?? 0), 0);
}

export const productCost = ({ cost, materials }: Pick<Product, "cost" | "materials">) =>
  cost === null || materials.some((material) => material.cost === null) ? null : Number(cost);

export function priceToKeepGain(price: string, previousCost: number, cost: number, typed: string) {
  const gain = Number(price) - previousCost;
  const suggested = Math.ceil((cost + gain) * 100 - 1e-6) / 100;
  const isEnough = positiveNumber(typed) >= suggested - 0.001;
  return gain >= 0.005 && cost > previousCost && !isEnough ? { gain, price: suggested } : null;
}
