import { cache } from "react";
import type { Material, Movement, PriceRecord, Purchase, SellerMaterial, Supplier } from "@bloque/api/types";
import { pathTo } from "@/lib/pathTo";
import { businessApi, readBody } from "../businessApi";

const readAll = cache(async (businessId: string) => {
  const { api, param } = await businessApi(businessId);
  const response = await api.materials.$get({ param });
  return (await readBody<{ materials: (Material | SellerMaterial)[] }>(response, "materials")).materials;
});

export const readMaterials = async (businessId: string) => (await readAll(businessId)) as Material[];
export const readSellerMaterials = async (businessId: string): Promise<SellerMaterial[]> => readAll(businessId);

export const readSuppliers = cache(async (businessId: string): Promise<Supplier[]> => {
  const { api, param } = await businessApi(businessId);
  return (await readBody<{ suppliers: Supplier[] }>(await api.suppliers.$get({ param }), "suppliers")).suppliers;
});

export async function readMovements(businessId: string, materialId: string): Promise<Movement[]> {
  const { api } = await businessApi(businessId);
  const response = await api.materials[":id"].movements.$get({ param: pathTo(businessId, materialId) });
  return (await readBody<{ movements: Movement[] }>(response, "movements")).movements;
}

export async function readPrices(
  businessId: string,
  query: { materialId?: string; supplierId?: string } = {},
): Promise<PriceRecord[]> {
  const { api, param } = await businessApi(businessId);
  return (await readBody<{ prices: PriceRecord[] }>(await api["price-history"].$get({ param, query }), "prices")).prices;
}

export async function readPurchase(businessId: string, purchaseId: string): Promise<Purchase> {
  const { api } = await businessApi(businessId);
  const response = await api.purchases[":id"].$get({ param: pathTo(businessId, purchaseId) });
  return (await readBody<{ purchase: Purchase }>(response, "purchase")).purchase;
}
