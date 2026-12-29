"use server";

import { refresh } from "next/cache";
import type { CostRise, ExchangeRate, NewPurchase } from "@bloque/api/types";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";

export type PurchaseReceipt = {
  version: number;
  materials: { sentId: string; id: string }[];
  costRises: CostRise[];
};

export async function savePurchase(businessId: string, purchase: NewPurchase): Promise<ActionResult<PurchaseReceipt>> {
  return attempt(async (token) => {
    const { purchases } = apiFor(token).businesses[":businessId"];
    const param = { businessId: encodeURIComponent(businessId) };
    const response = await purchases.$post({ param, json: purchase });
    if (!response.ok) return explainRefusal(response);

    const { version, materials } = (await response.json()).purchase;
    const rises = await purchases[":id"]["cost-rises"]
      .$get({ param: { ...param, id: encodeURIComponent(purchase.id) } })
      .catch(() => null);
    refresh();
    return {
      status: "done",
      value: { version, materials, costRises: rises?.ok ? (await rises.json()).costRises : [] },
    };
  });
}

export async function readRates(on: string): Promise<ActionResult<ExchangeRate[]>> {
  return attempt<ExchangeRate[]>(async (token) => {
    const response = await apiFor(token)["exchange-rates"].$get({ query: { on } });
    if (!response.ok) return { status: "failed" };
    const { rates } = (await response.json()) as { rates: ExchangeRate[] };
    return { status: "done", value: rates };
  });
}
