import type { Material, Product } from "@bloque/api/types";
import type { apiFor } from "@/lib/api";
import type { CostChange } from "./savedMessages";

export type Corrected = { version: number; stock: string | null; costRises: CostChange[] };

type Business = ReturnType<typeof apiFor>["businesses"][":businessId"];

export async function readStock(business: Business, businessId: string, materialId: string | null) {
  if (!materialId) return null;
  const response = await business.materials.$get({ param: { businessId: encodeURIComponent(businessId) } }).catch(() => null);
  if (!response?.ok) return null;
  const { materials } = (await response.json()) as { materials: Material[] };
  return materials.find(({ id }) => id === materialId)?.stock ?? null;
}

export async function readCosts(business: Business, businessId: string): Promise<Product[]> {
  const response = await business.products.$get({ param: { businessId: encodeURIComponent(businessId) } }).catch(() => null);
  if (!response?.ok) return [];
  return ((await response.json()) as { products: Product[] }).products;
}

export const costChanges = (before: Product[], after: Product[]): CostChange[] =>
  after.flatMap(({ id, name, price, status, cost }) => {
    const previousCost = before.find((product) => product.id === id)?.cost;
    return status === "active" && cost && previousCost ? [{ productId: id, name, price, previousCost, cost }] : [];
  });
