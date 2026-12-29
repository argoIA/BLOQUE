import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { rateDateSchema, venezuelaDay } from "./exchangeRate.ts";
import { ratesOn } from "./ratesOn.ts";

const invalidDate = { error: { code: "invalid_data", message: "Invalid date" } };
const futureDate = { error: { code: "future_date", message: "The date cannot be in the future" } };

const validDate = zValidator("query", rateDateSchema, (result, c) => {
  if (!result.success) return c.json(invalidDate, 400);
});

export const exchangeRatesRoutes = new Hono().get("/exchange-rates", requireSession, validDate, async (c) => {
  const now = new Date();
  const today = venezuelaDay(now);
  const on = c.req.valid("query").on ?? today;
  if (on > today) return c.json(futureDate, 400);

  return c.json({ on, rates: await ratesOn(c.get("session"), on, now) }, 200);
});
