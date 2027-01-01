"use server";

import type { Delivery, OrderLines } from "@bloque/api/types";
import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import { pathTo } from "@/lib/pathTo";

type Saved = Promise<ActionResult<number>>;

export async function correctOrder(
  businessId: string,
  id: string,
  json: { version: number; lines: OrderLines },
): Saved {
  return attempt<number>(async (token) => {
    const response = await apiFor(token).businesses[":businessId"].orders[":id"].$put({
      param: pathTo(businessId, id),
      json,
    });
    refresh();
    return response.ok ? { status: "done", value: (await response.json()).order.version } : explainRefusal(response);
  });
}

export async function deliverOrder(businessId: string, id: string, json: Delivery): Saved {
  return attempt<number>(async (token) => {
    const { delivery } = apiFor(token).businesses[":businessId"].orders[":id"];
    const response = await delivery.$post({ param: pathTo(businessId, id), json });
    refresh();
    return response.ok ? { status: "done", value: (await response.json()).order.version } : explainRefusal(response);
  });
}

export async function cancelOrder(businessId: string, id: string, json: { version: number; note: string }): Saved {
  return attempt<number>(async (token) => {
    const { cancellation } = apiFor(token).businesses[":businessId"].orders[":id"];
    const response = await cancellation.$post({ param: pathTo(businessId, id), json });
    refresh();
    return response.ok ? { status: "done", value: (await response.json()).order.version } : explainRefusal(response);
  });
}
