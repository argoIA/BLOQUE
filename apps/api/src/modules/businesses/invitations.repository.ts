import type { Session } from "../../lib/session.ts";
import { supabaseFor } from "../../lib/supabase.ts";
import type { Invitation, NewInvitation } from "./invitation.ts";

type Refusal = "not-found" | "owner-required";
type Invited = { invitation: Invitation; businessName: string; renewed: boolean };

export type InviteResult = Invited | Refusal | "already-member";
export type CancelResult = "cancelled" | Refusal | "already-accepted";

export async function inviteMember(
  { token }: Session,
  businessId: string,
  { email, role }: NewInvitation,
): Promise<InviteResult> {
  const { data, error } = await supabaseFor(token)
    .rpc("invite_member", { target_business_id: businessId, invited_email: email, invited_role: role })
    .single<{
      id: string;
      email: string;
      role: Invitation["role"];
      expires_at: string;
      business_name: string;
      renewed: boolean;
    }>();

  if (error?.code === "BQ002") return "not-found";
  if (error?.code === "BQ003") return "owner-required";
  if (error?.code === "BQ004") return "already-member";
  if (error) throw error;

  return {
    invitation: { id: data.id, email: data.email, role: data.role, expiresAt: data.expires_at },
    businessName: data.business_name,
    renewed: data.renewed,
  };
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

  if (error?.code === "BQ002") return "not-found";
  if (error?.code === "BQ003") return "owner-required";
  if (error?.code === "BQ005") return "already-accepted";
  if (error) throw error;
  return "cancelled";
}
