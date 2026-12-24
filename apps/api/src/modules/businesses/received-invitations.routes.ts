import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { requireSession } from "../../lib/session.ts";
import { acceptanceSchema } from "./invitation.ts";
import { acceptInvitation, findReceivedInvitation, findReceivedInvitations } from "./received-invitations.repository.ts";

const notFound = { error: { code: "not_found", message: "Not found" } };
const wrongEmail = { error: { code: "wrong_email", message: "This invitation is for another email" } };
const notValid = { error: { code: "invitation_not_valid", message: "This invitation is no longer valid" } };
const profileRequired = { error: { code: "profile_required", message: "Complete your profile first" } };
const invalidData = { error: { code: "invalid_data", message: "Invalid invitation" } };

const validId = zValidator("param", z.object({ id: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});
const validAcceptance = zValidator("json", acceptanceSchema, (result, c) => {
  if (!result.success) return c.json(invalidData, 400);
});

export const receivedInvitationsRoutes = new Hono()
  .get("/invitations", requireSession, async (c) => {
    return c.json({ invitations: await findReceivedInvitations(c.get("session")) }, 200);
  })
  .get("/invitations/:id", requireSession, validId, async (c) => {
    const result = await findReceivedInvitation(c.get("session"), c.req.valid("param").id);

    if (result === "not-found") return c.json(notFound, 404);
    if (result === "wrong-email") return c.json(wrongEmail, 403);
    if (result === "not-valid") return c.json(notValid, 409);
    return c.json({ invitation: result }, 200);
  })
  .patch("/invitations/:id", requireSession, validId, validAcceptance, async (c) => {
    const result = await acceptInvitation(c.get("session"), c.req.valid("param").id);

    if (result === "not-found") return c.json(notFound, 404);
    if (result === "wrong-email") return c.json(wrongEmail, 403);
    if (result === "not-valid") return c.json(notValid, 409);
    if (result === "profile-required") return c.json(profileRequired, 409);
    return c.json({ member: result }, 200);
  });
