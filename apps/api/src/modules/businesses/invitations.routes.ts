import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { requireSession } from "../../lib/session.ts";
import { cancellationSchema, newInvitationsSchema } from "./invitation.ts";
import { cancelInvitation, findInvitations } from "./invitations.repository.ts";
import { inviteMembers } from "./inviteMembers.ts";

const notFound = { error: { code: "not_found", message: "Not found" } };
const ownerRequired = { error: { code: "owner_required", message: "Only an owner can do this" } };
const alreadyAccepted = { error: { code: "already_accepted", message: "The invitation was already accepted" } };
const invalidData = { error: { code: "invalid_data", message: "Invalid invitation" } };

const validBusinessId = zValidator("param", z.object({ businessId: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});
const validIds = zValidator("param", z.object({ businessId: z.uuid(), id: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});
const validInvitations = zValidator("json", newInvitationsSchema, (result, c) => {
  if (!result.success) return c.json(invalidData, 400);
});
const validCancellation = zValidator("json", cancellationSchema, (result, c) => {
  if (!result.success) return c.json(invalidData, 400);
});

export const invitationsRoutes = new Hono()
  .get("/businesses/:businessId/invitations", requireSession, validBusinessId, async (c) => {
    const invitations = await findInvitations(c.get("session"), c.req.valid("param").businessId);

    if (invitations === "not-found") return c.json(notFound, 404);
    if (invitations === "owner-required") return c.json(ownerRequired, 403);
    return c.json({ invitations }, 200);
  })
  .post("/businesses/:businessId/invitations", requireSession, validBusinessId, validInvitations, async (c) => {
    const { businessId } = c.req.valid("param");
    const invitations = await inviteMembers(c.get("session"), businessId, c.req.valid("json").invitations);

    if (invitations === "not-found") return c.json(notFound, 404);
    if (invitations === "owner-required") return c.json(ownerRequired, 403);
    return c.json({ invitations }, 200);
  })
  .patch("/businesses/:businessId/invitations/:id", requireSession, validIds, validCancellation, async (c) => {
    const { businessId, id } = c.req.valid("param");
    const result = await cancelInvitation(c.get("session"), businessId, id);

    if (result === "not-found") return c.json(notFound, 404);
    if (result === "owner-required") return c.json(ownerRequired, 403);
    if (result === "already-accepted") return c.json(alreadyAccepted, 409);
    return c.json({ invitation: { id, status: result } }, 200);
  });
