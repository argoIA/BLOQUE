import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { validBody, validBusinessId, validIds } from "../../lib/validate.ts";
import { clientChangeSchema, newClientSchema } from "./client.ts";
import { createClient, findClients, updateClient } from "./clients.repository.ts";

const path = "/businesses/:businessId/clients";

export const clientsRoutes = new Hono()
  .get(path, requireSession, validBusinessId, async (c) => {
    return c.json({ clients: await findClients(c.get("session"), c.req.valid("param").businessId) }, 200);
  })
  .post(path, requireSession, validBusinessId, validBody(newClientSchema), async (c) => {
    const client = c.req.valid("json");
    const version = await createClient(c.get("session"), c.req.valid("param").businessId, client);
    return c.json({ client: { id: client.id, version } }, 201);
  })
  .put(`${path}/:id`, requireSession, validIds, validBody(clientChangeSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await updateClient(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ client: { id, version } }, 200);
  });
