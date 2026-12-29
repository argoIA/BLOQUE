import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { validBody, validBusinessId, validIds, versionOnlySchema } from "../../lib/validate.ts";
import { newStockOutSchema, stockOutChangeSchema } from "./stockOut.ts";
import { changeStockOut, takeOutStock, undoStockOut } from "./stock-outs.repository.ts";

const path = "/businesses/:businessId/stock-outs";

export const stockOutsRoutes = new Hono()
  .post(path, requireSession, validBusinessId, validBody(newStockOutSchema), async (c) => {
    const stockOut = c.req.valid("json");
    const version = await takeOutStock(c.get("session"), c.req.valid("param").businessId, stockOut);
    return c.json({ stockOut: { id: stockOut.id, version } }, 201);
  })
  .patch(`${path}/:id`, requireSession, validIds, validBody(stockOutChangeSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await changeStockOut(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ stockOut: { id, version } }, 200);
  })
  .post(`${path}/:id/undo`, requireSession, validIds, validBody(versionOnlySchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await undoStockOut(c.get("session"), businessId, id, c.req.valid("json").version);
    return c.json({ stockOut: { id, version } }, 200);
  });
