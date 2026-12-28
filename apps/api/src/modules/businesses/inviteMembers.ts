import { required } from "../../lib/env.ts";
import { sendMail } from "../../lib/mail.ts";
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

  const webUrl = required("WEB_URL");
  const results = await Promise.all(
    saved.map(async ({ businessName, outcome, ...invitation }): Promise<InvitationResult & { emailed?: true }> => {
      if (outcome !== "to_send") return { ...invitation, outcome };
      try {
        await sendMail(invitationEmail(invitation, businessName, webUrl));
        return { ...invitation, outcome: "sent", emailed: true };
      } catch (error) {
        console.error(error);
        return { ...invitation, outcome: "failed" };
      }
    }),
  );

  const emailed = results.filter((result) => result.emailed).map(({ id }) => id);
  if (emailed.length > 0) await markEmailed(session, businessId, emailed).catch(console.error);
  return results.map(({ id, email, role, outcome }) => ({ id, email, role, outcome }));
}
