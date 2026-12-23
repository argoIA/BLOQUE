import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { profileSchema } from "./profile.ts";
import { findProfile, saveProfile } from "./users.repository.ts";

const validProfile = zValidator("json", profileSchema, (result, c) => {
  if (!result.success) return c.json({ error: { code: "invalid_data", message: "Invalid profile" } }, 400);
});

export const usersRoutes = new Hono()
  .get("/me/profile", requireSession, async (c) => {
    return c.json({ profile: await findProfile(c.get("session")) });
  })
  .put("/me/profile", requireSession, validProfile, async (c) => {
    const profile = c.req.valid("json");
    await saveProfile(c.get("session"), profile);
    return c.json({ profile });
  });
