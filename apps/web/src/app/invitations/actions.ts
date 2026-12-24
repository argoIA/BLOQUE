"use server";

import { redirect } from "next/navigation";
import { createClient, readSession } from "@/lib/supabase/server";
import { sendCode } from "../login/actions";
import { joinBusiness, readInvitation } from "./invitation";

export type StepResult = { path: string } | { error: "failed" | "too-many" };

export async function requestCode(id: string): Promise<StepResult> {
  try {
    const invitation = await readInvitation(id);
    if (invitation?.status !== "pending") return { path: `/invitations/${id}` };

    const result = await sendCode(invitation.email);
    if ("secondsLeft" in result) return { path: `/invitations/${id}/verify` };
    return { error: result.status === "too-many" ? "too-many" : "failed" };
  } catch (error) {
    console.error(error);
    return { error: "failed" };
  }
}

export async function acceptInvitation(id: string): Promise<StepResult> {
  const session = await readSession({ readOnly: false });
  if (!session) return { path: `/invitations/${id}` };

  try {
    const businessId = await joinBusiness(session.token, id);
    return { path: businessId ? `/app/${businessId}` : `/invitations/${id}` };
  } catch (error) {
    console.error(error);
    return { error: "failed" };
  }
}

export async function enterBusiness(id: string): Promise<string> {
  const result = await acceptInvitation(id);
  return "path" in result ? result.path : `/invitations/${id}`;
}

export async function switchAccount(id: string) {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect(`/invitations/${id}`);
}
