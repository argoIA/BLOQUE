"use server";

import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import { pathTo } from "@/lib/pathTo";
import type { UndoTarget } from "./notice";

function sendUndo(token: string, businessId: string, target: UndoTarget) {
  const business = apiFor(token).businesses[":businessId"];
  const { id, version } = target;
  const param = pathTo(businessId, id);

  switch (target.kind) {
    case "purchase":
      return business.purchases[":id"].undo.$post({ param, json: { version } });
    case "stock-out":
      return business["stock-outs"][":id"].undo.$post({ param, json: { version } });
    case "material":
      return business.materials[":id"].$put({
        param,
        json: { version, name: target.name, lowStockAt: target.lowStockAt },
      });
    case "material-status":
      return business.materials[":id"].$patch({ param, json: { version, status: target.status } });
    case "product-status":
      return business.products[":id"].$patch({ param, json: { version, status: target.status } });
  }
}

export async function undoChange(businessId: string, target: UndoTarget): Promise<ActionResult> {
  return attempt(async (token) => {
    const response = await sendUndo(token, businessId, target);

    refresh();
    return response.ok ? { status: "done", value: null } : explainRefusal(response);
  });
}
