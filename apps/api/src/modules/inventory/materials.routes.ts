import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { statusSchema, validBody, validBusinessId, validIds } from "../../lib/validate.ts";
import { materialChangeSchema } from "./material.ts";
import {
  changeMaterialStatus,
  findMaterials,
  findReservations,
  findSavedChanges,
  updateMaterial,
} from "./materials.repository.ts";
import { findMovements } from "./movements.repository.ts";

const path = "/businesses/:businessId/materials";

export const materialsRoutes = new Hono()
  .get(path, requireSession, validBusinessId, async (c) => {
    const materials = await findMaterials(c.get("session"), c.req.valid("param").businessId);
    return c.json({ materials }, 200);
  })
  .get("/businesses/:businessId/saved-changes", requireSession, validBusinessId, async (c) => {
    return c.json({ ids: await findSavedChanges(c.get("session"), c.req.valid("param").businessId) }, 200);
  })
  .get(`${path}/:id/movements`, requireSession, validIds, async (c) => {
    const { businessId, id } = c.req.valid("param");
    return c.json({ movements: await findMovements(c.get("session"), businessId, id) }, 200);
  })
  .get(`${path}/:id/reservations`, requireSession, validIds, async (c) => {
    const { businessId, id } = c.req.valid("param");
    return c.json(
      {
        reservations: await findReservations(c.get("session"), businessId, id),
      },
      200,
    );
  })
  .put(`${path}/:id`, requireSession, validIds, validBody(materialChangeSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await updateMaterial(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ material: { id, version } }, 200);
  })
  .patch(`${path}/:id`, requireSession, validIds, validBody(statusSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await changeMaterialStatus(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ material: { id, version } }, 200);
  });
