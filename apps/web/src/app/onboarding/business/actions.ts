"use server";

import { apiFor } from "@/lib/api";
import { readSession } from "@/lib/supabase/server";
import type { BusinessDraft } from "./businessDraft";

export type CreateResult = "created" | "signed-out" | "profile-required" | "failed";

export async function createBusiness(business: BusinessDraft): Promise<CreateResult> {
  const session = await readSession({ readOnly: false });
  if (!session) return "signed-out";

  try {
    const response = await apiFor(session.token).businesses.$post({ json: business });
    if (response.ok) return "created";
    if (response.status === 409) return "profile-required";
    console.error(`Creating the business failed with ${response.status}`);
  } catch (error) {
    console.error(error);
  }
  return "failed";
}
