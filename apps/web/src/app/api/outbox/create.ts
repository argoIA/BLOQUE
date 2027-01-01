import type { NewClient, NewOrder, NewPayment, NewProduct, NewPurchase, NewStockOut } from "@bloque/api/types";
import type { Receipt } from "@/app/app/[businessId]/outbox/item";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";

const created = (version: number, more: Partial<Receipt> = {}): ActionResult<Receipt> => ({
  status: "done",
  value: { ...more, version, materials: [], costRises: [], savedAt: Date.now() },
});

const paramOf = (businessId: string) => ({ businessId: encodeURIComponent(businessId) });

export function savePurchase(businessId: string, purchase: NewPurchase): Promise<ActionResult<Receipt>> {
  return attempt<Receipt>(async (token) => {
    const { purchases } = apiFor(token).businesses[":businessId"];
    const param = paramOf(businessId);
    const response = await purchases.$post({ param, json: purchase });
    if (!response.ok) return explainRefusal(response);

    const { version, materials } = (await response.json()).purchase;
    const savedAt = Date.now();
    const rises = await purchases[":id"]["cost-rises"]
      .$get({ param: { ...param, id: encodeURIComponent(purchase.id) } })
      .catch(() => null);
    const costRises = rises?.ok ? (await rises.json()).costRises : [];
    return {
      status: "done",
      value: { version, materials, costRises, savedAt },
    };
  });
}

export function takeOut(businessId: string, stockOut: NewStockOut): Promise<ActionResult<Receipt>> {
  return attempt<Receipt>(async (token) => {
    const param = paramOf(businessId);
    const response = await apiFor(token).businesses[":businessId"]["stock-outs"].$post({ param, json: stockOut });
    return response.ok ? created((await response.json()).stockOut.version) : explainRefusal(response);
  });
}

export function createProduct(businessId: string, product: NewProduct): Promise<ActionResult<Receipt>> {
  return attempt<Receipt>(async (token) => {
    const param = paramOf(businessId);
    const response = await apiFor(token).businesses[":businessId"].products.$post({ param, json: product });
    return response.ok ? created((await response.json()).product.version) : explainRefusal(response);
  });
}

export function createClient(businessId: string, client: NewClient): Promise<ActionResult<Receipt>> {
  return attempt<Receipt>(async (token) => {
    const param = paramOf(businessId);
    const response = await apiFor(token).businesses[":businessId"].clients.$post({ param, json: client });
    return response.ok ? created((await response.json()).client.version) : explainRefusal(response);
  });
}

export function createOrder(businessId: string, order: NewOrder): Promise<ActionResult<Receipt>> {
  return attempt<Receipt>(async (token) => {
    const param = paramOf(businessId);
    const response = await apiFor(token).businesses[":businessId"].orders.$post({ param, json: order });
    if (!response.ok) return explainRefusal(response);
    const { version, code } = (await response.json()).order;
    return created(version, { code });
  });
}

export function registerPayment(businessId: string, payment: NewPayment): Promise<ActionResult<Receipt>> {
  return attempt<Receipt>(async (token) => {
    const param = paramOf(businessId);
    const response = await apiFor(token).businesses[":businessId"].payments.$post({ param, json: payment });
    if (!response.ok) return explainRefusal(response);
    const { version, value, owed } = (await response.json()).payment;
    return created(version, { value, owed });
  });
}
