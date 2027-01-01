import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { validBody, validBusinessId, validIds, versionOnlySchema } from "../../lib/validate.ts";
import { prepareRate } from "../inventory/ratesOn.ts";
import { newPaymentSchema } from "./payment.ts";
import { cancelPayment, findPayments, registerPayment } from "./payments.repository.ts";

const path = "/businesses/:businessId/payments";

export const paymentsRoutes = new Hono()
  .get(path, requireSession, validBusinessId, async (c) => {
    return c.json({ payments: await findPayments(c.get("session"), c.req.valid("param").businessId) }, 200);
  })
  .post(path, requireSession, validBusinessId, validBody(newPaymentSchema), async (c) => {
    const payment = c.req.valid("json");
    await prepareRate(c.get("session"), payment.rateKind, payment.paidOn);
    const saved = await registerPayment(c.get("session"), c.req.valid("param").businessId, payment);
    return c.json({ payment: { id: payment.id, ...saved } }, 201);
  })
  .post(`${path}/:id/cancellation`, requireSession, validIds, validBody(versionOnlySchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await cancelPayment(c.get("session"), businessId, id, c.req.valid("json").version);
    return c.json({ payment: { id, version } }, 200);
  });
