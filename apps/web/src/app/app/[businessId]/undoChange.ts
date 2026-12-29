"use server";

import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import type { Undo } from "./notice";

export async function undoChange(businessId: string, { id, version }: Undo): Promise<ActionResult> {
  return attempt(async (token) => {
    const business = apiFor(token).businesses[":businessId"];
    const request = {
      param: { businessId: encodeURIComponent(businessId), id: encodeURIComponent(id) },
      json: { version },
    };
    const response = await business.purchases[":id"].undo.$post(request);

    refresh();
    return response.ok ? { status: "done", value: null } : explainRefusal(response);
  });
}
