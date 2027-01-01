import { cache } from "react";
import type {
  Material,
  Movement,
  PriceRecord,
  Purchase,
  Reservation,
  SellerMaterial,
  Supplier,
} from "@bloque/api/types";
import { pathTo } from "@/lib/pathTo";
import { businessApi, readBody } from "../businessApi";
import type { StockData } from "../outbox/projected";

const readAll = cache(async (businessId: string) => {
  const { api, param } = await businessApi(businessId);
  const at = Date.now();
  const response = await api.materials.$get({ param });
  return { at, ...(await readBody<{ materials: (Material | SellerMaterial)[] }>(response, "materials")) };
});

export const readMaterials = async (businessId: string) => (await readAll(businessId)).materials as Material[];
export const readSellerStock = async (businessId: string): Promise<{ materials: SellerMaterial[]; at: number }> =>
  readAll(businessId);

export async function readStockData(businessId: string): Promise<StockData> {
  const { api, param } = await businessApi(businessId);
  const [{ at }, materials, saved] = await Promise.all([
    readAll(businessId),
    readMaterials(businessId),
    api["saved-changes"].$get({ param }).then((response) => readBody<{ ids: string[] }>(response, "saved changes")),
  ]);
  return { at, materials, saved: saved.ids };
}

export const readSuppliers = cache(async (businessId: string): Promise<Supplier[]> => {
  const { api, param } = await businessApi(businessId);
  return (await readBody<{ suppliers: Supplier[] }>(await api.suppliers.$get({ param }), "suppliers")).suppliers;
});

export async function readMovements(businessId: string, materialId: string): Promise<Movement[]> {
  const { api } = await businessApi(businessId);
  const response = await api.materials[":id"].movements.$get({ param: pathTo(businessId, materialId) });
  return (await readBody<{ movements: Movement[] }>(response, "movements")).movements;
}

export async function readReservations(businessId: string, materialId: string): Promise<Reservation[]> {
  const { api } = await businessApi(businessId);
  const response = await api.materials[":id"].reservations.$get({
    param: pathTo(businessId, materialId),
  });
  return (await readBody<{ reservations: Reservation[] }>(response, "reservations")).reservations;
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
