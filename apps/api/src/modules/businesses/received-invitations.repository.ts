import type { Session } from "../../lib/session.ts";
import { supabaseAnonymous, supabaseFor } from "../../lib/supabase.ts";
import type { AcceptedMember, InvitationPreview, ReceivedInvitation } from "./invitation.ts";

type Refusal = "not-found" | "wrong-email" | "not-valid";
type InvitationRow = {
  id: string;
  business_name: string;
  role: ReceivedInvitation["role"];
  status: ReceivedInvitation["status"];
  expires_at: string;
};

const refusals: Record<string, Refusal> = { BQ002: "not-found", BQ006: "wrong-email", BQ007: "not-valid" };

const toInvitation = (row: InvitationRow): ReceivedInvitation => ({
  id: row.id,
  businessName: row.business_name,
  role: row.role,
  status: row.status,
  expiresAt: row.expires_at,
});

export async function findReceivedInvitations({ token }: Session): Promise<ReceivedInvitation[]> {
  const { data } = await supabaseFor(token).rpc("find_received_invitations").throwOnError();
  return (data as InvitationRow[]).map(toInvitation);
}

export async function previewInvitation(id: string): Promise<InvitationPreview | "not-found" | "not-valid"> {
  const { data, error } = await supabaseAnonymous()
    .rpc("preview_invitation", { invitation_id: id })
    .single<Omit<InvitationRow, "expires_at"> & { email: string; invited_by_name: string | null }>();

  if (error?.code === "BQ002") return "not-found";
  if (error?.code === "BQ007") return "not-valid";
  if (error) throw error;
  return {
    id: data.id,
    businessName: data.business_name,
    invitedByName: data.invited_by_name,
    email: data.email,
    role: data.role,
    status: data.status,
  };
}

export async function acceptInvitation(
  { token }: Session,
  id: string,
): Promise<AcceptedMember | Refusal | "profile-required"> {
  const { data, error } = await supabaseFor(token)
    .rpc("accept_invitation", { invitation_id: id })
    .single<{ business_id: string; role: AcceptedMember["role"] }>();

  if (error?.code === "BQ001") return "profile-required";
  const refusal = error && refusals[error.code];
  if (refusal) return refusal;
  if (error) throw error;
  return { businessId: data.business_id, role: data.role };
}
