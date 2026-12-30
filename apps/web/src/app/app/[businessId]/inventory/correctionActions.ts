"use server";

import type { NewStockOut, PurchaseCorrection } from "@bloque/api/types";
import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import { pathTo } from "@/lib/pathTo";
import { type Corrected, costChanges, readCosts, readStock } from "./stockAfter";

const cancelled = "cancelled" as const;

export async function correctPurchase(
  businessId: string,
  id: string,
  change: PurchaseCorrection | { version: number },
  materialId: string | null,
): Promise<ActionResult<Corrected>> {
  return attempt<Corrected>(async (token) => {
    const business = apiFor(token).businesses[":businessId"];
    const purchase = business.purchases[":id"];
    const param = pathTo(businessId, id);
    const before = await readCosts(business, businessId);
    const response =
      "lines" in change
        ? await purchase.$put({ param, json: change })
        : await purchase.$patch({ param, json: { version: change.version, status: cancelled } });

    refresh();
    if (!response.ok) return explainRefusal(response);
    const [{ purchase: saved }, stock, after] = await Promise.all([
      response.json(),
      readStock(business, businessId, materialId),
      readCosts(business, businessId),
    ]);
    return { status: "done", value: { version: saved.version, stock, costRises: costChanges(before, after) } };
  });
}

export async function takeOut(businessId: string, stockOut: NewStockOut): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const param = { businessId: encodeURIComponent(businessId) };
    const response = await apiFor(token).businesses[":businessId"]["stock-outs"].$post({ param, json: stockOut });

    refresh();
    if (!response.ok) return explainRefusal(response);
    return { status: "done", value: (await response.json()).stockOut.version };
  });
}

export async function correctStockOut(
  businessId: string,
  id: string,
  { version, quantity }: { version: number; quantity: string | null },
  materialId: string,
): Promise<ActionResult<Corrected>> {
  return attempt<Corrected>(async (token) => {
    const business = apiFor(token).businesses[":businessId"];
    const response = await business["stock-outs"][":id"].$patch({
      param: pathTo(businessId, id),
      json: quantity === null ? { version, status: cancelled } : { version, quantity },
    });

    refresh();
    if (!response.ok) return explainRefusal(response);
    const { stockOut } = await response.json();
    const stock = await readStock(business, businessId, materialId);
    return { status: "done", value: { version: stockOut.version, stock, costRises: [] } };
  });
}
