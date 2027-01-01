import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { requireSession } from "../../lib/session.ts";
import { memberChangeSchema } from "./member.ts";
import { changeMember, findMembers } from "./members.repository.ts";

const notFound = { error: { code: "not_found", message: "Not found" } };
const ownerRequired = { error: { code: "owner_required", message: "Only an owner can do this" } };
const ownerProtected = { error: { code: "owner_protected", message: "Only that owner can change their own access" } };
const lastOwner = { error: { code: "last_owner", message: "The business needs at least one owner" } };
const sellerUnavailable = { error: { code: "seller_unavailable", message: "Choose an active member of the business" } };
const invalidData = { error: { code: "invalid_data", message: "Invalid change" } };

const validBusinessId = zValidator("param", z.object({ businessId: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});
const validIds = zValidator("param", z.object({ businessId: z.uuid(), id: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});
const validChange = zValidator("json", memberChangeSchema, (result, c) => {
  if (!result.success) return c.json(invalidData, 400);
});

export const membersRoutes = new Hono()
  .get("/businesses/:businessId/members", requireSession, validBusinessId, async (c) => {
    const members = await findMembers(c.get("session"), c.req.valid("param").businessId);

    if (members === "not-found") return c.json(notFound, 404);
    return c.json({ members }, 200);
  })
  .patch("/businesses/:businessId/members/:id", requireSession, validIds, validChange, async (c) => {
    const { businessId, id } = c.req.valid("param");
    const change = c.req.valid("json");
    const result = await changeMember(c.get("session"), businessId, id, change);

    if (result === "not-found") return c.json(notFound, 404);
    if (result === "owner-required") return c.json(ownerRequired, 403);
    if (result === "owner-protected") return c.json(ownerProtected, 403);
    if (result === "last-owner") return c.json(lastOwner, 409);
    if (result === "seller-unavailable") return c.json(sellerUnavailable, 409);
    return c.json({ member: { id, ...change } }, 200);
  });
