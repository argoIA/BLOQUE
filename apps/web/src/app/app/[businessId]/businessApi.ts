import { notFound, redirect } from "next/navigation";
import { apiFor } from "@/lib/api";
import { readSession } from "@/lib/supabase/server";

export async function businessApi(businessId: string) {
  const session = await readSession();
  if (!session) redirect("/login");
  return {
    api: apiFor(session.token).businesses[":businessId"],
    param: { businessId: encodeURIComponent(businessId) },
  };
}

type Response = { ok: boolean; status: number; json: () => Promise<unknown> };

export async function readBody<Body>(response: Response, name: string) {
  if (response.status === 404 || response.status === 403) notFound();
  if (!response.ok) throw new Error(`Reading the ${name} failed with ${response.status}`);
  return (await response.json()) as Body;
}
