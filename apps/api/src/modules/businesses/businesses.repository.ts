import type { Session } from "../../lib/session.ts";
import { supabaseFor } from "../../lib/supabase.ts";
import type { JoinedBusiness, NewBusiness } from "./business.ts";

export type CreateResult = "created" | "profile-required" | "not-found";

export async function createBusiness({ token }: Session, business: NewBusiness): Promise<CreateResult> {
  const { error } = await supabaseFor(token).rpc("create_business", {
    business_id: business.id,
    business_name: business.name,
    business_legal_name: business.legalName,
    business_tax_id: business.taxId,
    business_fiscal_address: business.fiscalAddress,
  });

  if (error?.code === "BQ001") return "profile-required";
  if (error?.code === "BQ002") return "not-found";
  if (error) throw error;
  return "created";
}

export async function findBusinesses({ token }: Session): Promise<JoinedBusiness[]> {
  const { data } = await supabaseFor(token)
    .from("businesses")
    .select("id, name, members!inner(role)")
    .order("created_at")
    .throwOnError();

  return data.map(({ id, name, members: [membership] }) => ({ id, name, role: membership?.role }));
}
