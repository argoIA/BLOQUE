import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { validBody, validBusinessId, validIds, versionOnlySchema } from "../../lib/validate.ts";
import { findCostRises } from "./cost-rises.repository.ts";
import { cancellationSchema, newPurchaseSchema, purchaseCorrectionSchema } from "./purchase.ts";
import { addPurchase, closePurchase, correctPurchase, findPurchase } from "./purchases.repository.ts";
import { prepareRate } from "./ratesOn.ts";

const path = "/businesses/:businessId/purchases";
const notFound = { error: { code: "not_found", message: "Not found" } };

export const purchasesRoutes = new Hono()
  .post(path, requireSession, validBusinessId, validBody(newPurchaseSchema), async (c) => {
    const purchase = c.req.valid("json");
    await prepareRate(c.get("session"), purchase.rateKind, purchase.purchasedOn);
    const receipt = await addPurchase(c.get("session"), c.req.valid("param").businessId, purchase);
    return c.json({ purchase: { id: purchase.id, ...receipt } }, 201);
  })
  .get(`${path}/:id`, requireSession, validIds, async (c) => {
    const { businessId, id } = c.req.valid("param");
    const purchase = await findPurchase(c.get("session"), businessId, id);
    return purchase ? c.json({ purchase }, 200) : c.json(notFound, 404);
  })
  .put(`${path}/:id`, requireSession, validIds, validBody(purchaseCorrectionSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const purchase = c.req.valid("json");
    await prepareRate(c.get("session"), purchase.rateKind, purchase.purchasedOn);
    const version = await correctPurchase(c.get("session"), businessId, id, purchase);
    return c.json({ purchase: { id, version } }, 200);
  })
  .patch(`${path}/:id`, requireSession, validIds, validBody(cancellationSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const known = c.req.valid("json").version;
    const version = await closePurchase(c.get("session"), "cancel_purchase", businessId, id, known);
    return c.json({ purchase: { id, version } }, 200);
  })
  .post(`${path}/:id/undo`, requireSession, validIds, validBody(versionOnlySchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const known = c.req.valid("json").version;
    const version = await closePurchase(c.get("session"), "undo_purchase", businessId, id, known);
    return c.json({ purchase: { id, version } }, 200);
  })
  .get(`${path}/:id/cost-rises`, requireSession, validIds, async (c) => {
    const { businessId, id } = c.req.valid("param");
    return c.json({ costRises: await findCostRises(c.get("session"), businessId, id) }, 200);
  });
