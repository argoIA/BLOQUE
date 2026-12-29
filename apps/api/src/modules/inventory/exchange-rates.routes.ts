import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { rateDateSchema, venezuelaDay } from "./exchangeRate.ts";
import { findExchangeRates } from "./exchange-rates.repository.ts";
import { savePastRates } from "./pastRates.ts";
import { updateRates } from "./updateRates.ts";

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

  const session = c.get("session");
  const rates = await findExchangeRates(session, on);
  const updated = await (on === today ? updateRates(rates, now) : savePastRates(rates, on, now));

  return c.json({ on, rates: updated ? await findExchangeRates(session, on) : rates }, 200);
});
