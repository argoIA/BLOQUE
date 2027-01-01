"use server";

import type { ClientChange } from "@bloque/api/types";
import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import { pathTo } from "@/lib/pathTo";

export async function saveClient(businessId: string, id: string, edit: ClientChange): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const { clients } = apiFor(token).businesses[":businessId"];
    const response = await clients[":id"].$put({ param: pathTo(businessId, id), json: edit });
    refresh();
    if (!response.ok) return explainRefusal(response);
    return { status: "done", value: (await response.json()).client.version };
  });
}
