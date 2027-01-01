import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { validBody, validBusinessId, validIds } from "../../lib/validate.ts";
import { cancellationSchema, deliverySchema, newOrderSchema, orderChangeSchema } from "./order.ts";
import { cancelOrder, createOrder, deliverOrder, findOrder, findOrders, updateOrder } from "./orders.repository.ts";

const path = "/businesses/:businessId/orders";

export const ordersRoutes = new Hono()
  .get(path, requireSession, validBusinessId, async (c) => {
    return c.json({ orders: await findOrders(c.get("session"), c.req.valid("param").businessId) }, 200);
  })
  .get(`${path}/:id`, requireSession, validIds, async (c) => {
    const { businessId, id } = c.req.valid("param");
    return c.json({ order: await findOrder(c.get("session"), businessId, id) }, 200);
  })
  .post(path, requireSession, validBusinessId, validBody(newOrderSchema), async (c) => {
    const order = c.req.valid("json");
    const { version, code } = await createOrder(c.get("session"), c.req.valid("param").businessId, order);
    return c.json({ order: { id: order.id, version, code } }, 201);
  })
  .put(`${path}/:id`, requireSession, validIds, validBody(orderChangeSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await updateOrder(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ order: { id, version } }, 200);
  })
  .post(`${path}/:id/delivery`, requireSession, validIds, validBody(deliverySchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await deliverOrder(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ order: { id, version } }, 200);
  })
  .post(`${path}/:id/cancellation`, requireSession, validIds, validBody(cancellationSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await cancelOrder(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ order: { id, version } }, 200);
  });
