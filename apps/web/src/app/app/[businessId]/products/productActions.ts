"use server";

import type { NewProduct, ProductChange } from "@bloque/api/types";
import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import { pathTo } from "@/lib/pathTo";

type StatusEdit = { version: number; status: "active" | "archived" };

const productsOf = (token: string) => apiFor(token).businesses[":businessId"].products;

export async function createProduct(businessId: string, product: NewProduct): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const param = { businessId: encodeURIComponent(businessId) };
    const response = await productsOf(token).$post({ param, json: product });
    refresh();
    if (!response.ok) return explainRefusal(response);
    return { status: "done", value: (await response.json()).product.version };
  });
}

export async function saveProduct(businessId: string, id: string, edit: ProductChange): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const response = await productsOf(token)[":id"].$put({ param: pathTo(businessId, id), json: edit });
    refresh();
    if (!response.ok) return explainRefusal(response);
    return { status: "done", value: (await response.json()).product.version };
  });
}

export async function changeProductStatus(
  businessId: string,
  id: string,
  edit: StatusEdit,
): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const response = await productsOf(token)[":id"].$patch({ param: pathTo(businessId, id), json: edit });
    refresh();
    if (!response.ok) return explainRefusal(response);
    return { status: "done", value: (await response.json()).product.version };
  });
}
