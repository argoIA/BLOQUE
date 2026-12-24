import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { required } from "../../lib/env.ts";
import { sendMail } from "../../lib/mail.ts";
import { requireSession } from "../../lib/session.ts";
import { cancellationSchema, newInvitationSchema } from "./invitation.ts";
import { invitationEmail } from "./invitationEmail.ts";
import { cancelInvitation, inviteMember } from "./invitations.repository.ts";

const notFound = { error: { code: "not_found", message: "Not found" } };
const ownerRequired = { error: { code: "owner_required", message: "Only an owner can do this" } };
const alreadyMember = { error: { code: "already_member", message: "This person is already a member" } };
const alreadyAccepted = { error: { code: "already_accepted", message: "The invitation was already accepted" } };
const emailNotSent = { error: { code: "email_not_sent", message: "Invitation saved, but the email was not sent" } };
const invalidData = { error: { code: "invalid_data", message: "Invalid invitation" } };

const validBusinessId = zValidator("param", z.object({ businessId: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});
const validIds = zValidator("param", z.object({ businessId: z.uuid(), id: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});
const validInvitation = zValidator("json", newInvitationSchema, (result, c) => {
  if (!result.success) return c.json(invalidData, 400);
});
const validCancellation = zValidator("json", cancellationSchema, (result, c) => {
  if (!result.success) return c.json(invalidData, 400);
});

export const invitationsRoutes = new Hono()
  .post("/businesses/:businessId/invitations", requireSession, validBusinessId, validInvitation, async (c) => {
    const { businessId } = c.req.valid("param");
    const result = await inviteMember(c.get("session"), businessId, c.req.valid("json"));

    if (result === "not-found") return c.json(notFound, 404);
    if (result === "owner-required") return c.json(ownerRequired, 403);
    if (result === "already-member") return c.json(alreadyMember, 409);

    const { invitation, businessName, renewed } = result;
    try {
      await sendMail(invitationEmail(invitation, businessName, required("WEB_URL")));
    } catch (error) {
      console.error(error);
      return c.json(emailNotSent, 502);
    }
    return c.json({ invitation }, renewed ? 200 : 201);
  })
  .patch("/businesses/:businessId/invitations/:id", requireSession, validIds, validCancellation, async (c) => {
    const { businessId, id } = c.req.valid("param");
    const result = await cancelInvitation(c.get("session"), businessId, id);

    if (result === "not-found") return c.json(notFound, 404);
    if (result === "owner-required") return c.json(ownerRequired, 403);
    if (result === "already-accepted") return c.json(alreadyAccepted, 409);
    return c.json({ invitation: { id, status: result } }, 200);
  });
