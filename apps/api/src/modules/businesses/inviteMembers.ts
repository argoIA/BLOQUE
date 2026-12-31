import { required } from "../../lib/env.ts";
import { sendMails } from "../../lib/mail.ts";
import type { Session } from "../../lib/session.ts";
import type { InvitationResult, NewInvitation } from "./invitation.ts";
import { invitationEmail } from "./invitationEmail.ts";
import { markEmailed, saveInvitations } from "./invitations.repository.ts";

export async function inviteMembers(
  session: Session,
  businessId: string,
  invitations: NewInvitation[],
): Promise<InvitationResult[] | "not-found" | "owner-required"> {
  const saved = await saveInvitations(session, businessId, invitations);
  if (typeof saved === "string") return saved;

  const toSend = saved.filter(({ outcome }) => outcome === "to_send");
  const emailed = await emailInvitations(toSend);
  if (emailed.length > 0) await markEmailed(session, businessId, emailed).catch(console.error);

  return saved.map(({ id, email, role, outcome }) => {
    if (outcome !== "to_send") return { id, email, role, outcome };
    return { id, email, role, outcome: emailed.includes(id) ? "sent" : "failed" };
  });
}

async function emailInvitations(invitations: (NewInvitation & { businessName: string })[]) {
  if (invitations.length === 0) return [];
  const webUrl = required("WEB_URL");
  try {
    const sent = await sendMails(
      invitations.map(({ businessName, ...invitation }) => invitationEmail(invitation, businessName, webUrl)),
    );
    return invitations.filter((_, index) => sent[index]).map(({ id }) => id);
  } catch (error) {
    console.error(error);
    return [];
  }
}
