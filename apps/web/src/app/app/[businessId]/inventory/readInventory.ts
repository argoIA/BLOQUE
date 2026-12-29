import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Material, SellerMaterial, Supplier } from "@bloque/api/types";
import { apiFor } from "@/lib/api";
import { readSession } from "@/lib/supabase/server";

async function businessApi(businessId: string) {
  const session = await readSession();
  if (!session) redirect("/login");
  return {
    api: apiFor(session.token).businesses[":businessId"],
    param: { businessId: encodeURIComponent(businessId) },
  };
}

async function body<Body>(response: { ok: boolean; status: number; json: () => Promise<unknown> }, name: string) {
  if (response.status === 404 || response.status === 403) notFound();
  if (!response.ok) throw new Error(`Reading the ${name} failed with ${response.status}`);
  return (await response.json()) as Body;
}

const readAll = cache(async (businessId: string) => {
  const { api, param } = await businessApi(businessId);
  const response = await api.materials.$get({ param });
  return (await body<{ materials: (Material | SellerMaterial)[] }>(response, "materials")).materials;
});

export const readMaterials = async (businessId: string) => (await readAll(businessId)) as Material[];
export const readSellerMaterials = async (businessId: string): Promise<SellerMaterial[]> => readAll(businessId);

export const readSuppliers = cache(async (businessId: string): Promise<Supplier[]> => {
  const { api, param } = await businessApi(businessId);
  return (await body<{ suppliers: Supplier[] }>(await api.suppliers.$get({ param }), "suppliers")).suppliers;
});
