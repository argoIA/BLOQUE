"use server";

import { refresh } from "next/cache";
import { apiFor } from "@/lib/api";
import { attempt, explainRefusal, type ActionResult } from "@/lib/attempt";
import { pathTo } from "@/lib/pathTo";

type MaterialEdit = { version: number; name: string; lowStockAt: string | null };
type StatusEdit = { version: number; status: "active" | "archived" };

const materialsOf = (token: string) => apiFor(token).businesses[":businessId"].materials[":id"];

export async function saveMaterial(businessId: string, id: string, edit: MaterialEdit): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const response = await materialsOf(token).$put({ param: pathTo(businessId, id), json: edit });
    refresh();
    if (!response.ok) return explainRefusal(response);
    return { status: "done", value: (await response.json()).material.version };
  });
}

export async function changeMaterialStatus(
  businessId: string,
  id: string,
  edit: StatusEdit,
): Promise<ActionResult<number>> {
  return attempt<number>(async (token) => {
    const response = await materialsOf(token).$patch({ param: pathTo(businessId, id), json: edit });
    refresh();
    if (!response.ok) return explainRefusal(response);
    return { status: "done", value: (await response.json()).material.version };
  });
}
