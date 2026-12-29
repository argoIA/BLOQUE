import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { validBusinessId, validQuery } from "../../lib/validate.ts";
import { priceHistorySchema } from "./supplier.ts";
import { findPriceHistory, findSuppliers } from "./suppliers.repository.ts";

export const suppliersRoutes = new Hono()
  .get("/businesses/:businessId/suppliers", requireSession, validBusinessId, async (c) => {
    return c.json({ suppliers: await findSuppliers(c.get("session"), c.req.valid("param").businessId) }, 200);
  })
  .get(
    "/businesses/:businessId/price-history",
    requireSession,
    validBusinessId,
    validQuery(priceHistorySchema),
    async (c) => {
      const { businessId } = c.req.valid("param");
      return c.json({ prices: await findPriceHistory(c.get("session"), businessId, c.req.valid("query")) }, 200);
    },
  );
