"use server";

import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import { pathTo } from "@/lib/pathTo";

export async function cancelPayment(businessId: string, id: string, version: number): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const { cancellation } = apiFor(token).businesses[":businessId"].payments[":id"];
    const response = await cancellation.$post({ param: pathTo(businessId, id), json: { version } });
    refresh();
    return response.ok ? { status: "done", value: (await response.json()).payment.version } : explainRefusal(response);
  });
}
