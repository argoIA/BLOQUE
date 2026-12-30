import type { Product, SellerProduct } from "@bloque/api/types";
import { cache } from "react";
import { businessApi, readBody } from "../businessApi";

const readAll = cache(async (businessId: string) => {
  const { api, param } = await businessApi(businessId);
  const response = await api.products.$get({ param });
  return (await readBody<{ products: (Product | SellerProduct)[] }>(response, "products")).products;
});

export const readProducts = async (businessId: string) => (await readAll(businessId)) as Product[];
export const readSellerProducts = async (businessId: string): Promise<SellerProduct[]> => readAll(businessId);
