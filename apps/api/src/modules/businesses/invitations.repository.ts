import type { Session } from "../../lib/session.ts";
import { supabaseFor } from "../../lib/supabase.ts";
import type { InvitationResult, NewInvitation, PendingInvitation } from "./invitation.ts";

type Refusal = "not-found" | "owner-required";
type SavedInvitation = NewInvitation & {
  businessName: string;
  outcome: "to_send" | Exclude<InvitationResult["outcome"], "failed">;
};
type SavedRow = Omit<SavedInvitation, "businessName"> & { business_name: string };
type PendingRow = Pick<PendingInvitation, "id" | "email" | "role"> & { expires_at: string; emailed_at: string | null };

export type CancelResult = "cancelled" | Refusal | "already-accepted";

const refusals: Record<string, Refusal> = { BQ002: "not-found", BQ003: "owner-required" };

export async function findInvitations({ token }: Session, businessId: string): Promise<PendingInvitation[] | Refusal> {
  const { data, error } = await supabaseFor(token).rpc("find_invitations", { target_business_id: businessId });

  const refusal = error && refusals[error.code];
  if (refusal) return refusal;
  if (error) throw error;
  return (data as PendingRow[]).map((row) => ({
    id: row.id,
    email: row.email,
    role: row.role,
    expiresAt: row.expires_at,
    emailed: row.emailed_at !== null,
  }));
}

export async function saveInvitations(
  { token }: Session,
  businessId: string,
  invitations: NewInvitation[],
): Promise<SavedInvitation[] | Refusal> {
  const { data, error } = await supabaseFor(token).rpc("invite_members", {
    target_business_id: businessId,
    new_invitations: invitations,
  });

  const refusal = error && refusals[error.code];
  if (refusal) return refusal;
  if (error) throw error;
  return (data as SavedRow[]).map((row) => ({
    id: row.id,
    email: row.email,
    role: row.role,
    businessName: row.business_name,
    outcome: row.outcome,
  }));
}

export async function markEmailed({ token }: Session, businessId: string, ids: string[]) {
  await supabaseFor(token)
    .rpc("mark_invitations_emailed", { target_business_id: businessId, invitation_ids: ids })
    .throwOnError();
}

export async function cancelInvitation(
  { token }: Session,
  businessId: string,
  invitationId: string,
): Promise<CancelResult> {
  const { error } = await supabaseFor(token).rpc("cancel_invitation", {
    target_business_id: businessId,
    invitation_id: invitationId,
  });

  const refusal = error && refusals[error.code];
  if (refusal) return refusal;
  if (error?.code === "BQ005") return "already-accepted";
  if (error) throw error;
  return "cancelled";
}
