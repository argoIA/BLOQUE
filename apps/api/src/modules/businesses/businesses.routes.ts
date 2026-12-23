import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { newBusinessSchema } from "./business.ts";
import { createBusiness, findBusinesses } from "./businesses.repository.ts";

const validBusiness = zValidator("json", newBusinessSchema, (result, c) => {
  if (!result.success) return c.json({ error: { code: "invalid_data", message: "Invalid business" } }, 400);
});

export const businessesRoutes = new Hono()
  .get("/businesses", requireSession, async (c) => {
    return c.json({ businesses: await findBusinesses(c.get("session")) });
  })
  .post("/businesses", requireSession, validBusiness, async (c) => {
    const business = c.req.valid("json");
    const result = await createBusiness(c.get("session"), business);

    if (result === "profile-required") {
      return c.json({ error: { code: "profile_required", message: "Complete your profile first" } }, 409);
    }
    if (result === "not-found") return c.json({ error: { code: "not_found", message: "Not found" } }, 404);
    return c.json({ business: { id: business.id, name: business.name } }, 201);
  });
