import type { Product, SellerProduct } from "@bloque/api/types";
import { cache } from "react";
import { businessApi, readBody } from "../businessApi";

const readAll = cache(async (businessId: string) => {
  const { api, param } = await businessApi(businessId);
  const at = Date.now();
  const response = await api.products.$get({ param });
  return { at, ...(await readBody<{ products: (Product | SellerProduct)[] }>(response, "products")) };
});

export const readProducts = async (businessId: string) => (await readAll(businessId)).products as Product[];
export const readSellerProducts = async (businessId: string): Promise<{ products: SellerProduct[]; at: number }> =>
  readAll(businessId);
