import { Hono } from "hono";
import { requireSession } from "../../lib/session.ts";
import { statusSchema, validBody, validBusinessId, validIds } from "../../lib/validate.ts";
import { newProductSchema, productChangeSchema } from "./product.ts";
import { changeProductStatus, createProduct, findProducts, updateProduct } from "./products.repository.ts";

const path = "/businesses/:businessId/products";

export const productsRoutes = new Hono()
  .get(path, requireSession, validBusinessId, async (c) => {
    return c.json({ products: await findProducts(c.get("session"), c.req.valid("param").businessId) }, 200);
  })
  .post(path, requireSession, validBusinessId, validBody(newProductSchema), async (c) => {
    const product = c.req.valid("json");
    const version = await createProduct(c.get("session"), c.req.valid("param").businessId, product);
    return c.json({ product: { id: product.id, version } }, 201);
  })
  .put(`${path}/:id`, requireSession, validIds, validBody(productChangeSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await updateProduct(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ product: { id, version } }, 200);
  })
  .patch(`${path}/:id`, requireSession, validIds, validBody(statusSchema), async (c) => {
    const { businessId, id } = c.req.valid("param");
    const version = await changeProductStatus(c.get("session"), businessId, id, c.req.valid("json"));
    return c.json({ product: { id, version } }, 200);
  });
