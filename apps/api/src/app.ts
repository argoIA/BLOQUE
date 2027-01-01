import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { BusinessError } from "./lib/businessError.ts";
import { businessesRoutes } from "./modules/businesses/businesses.routes.ts";
import { invitationsRoutes } from "./modules/businesses/invitations.routes.ts";
import { membersRoutes } from "./modules/businesses/members.routes.ts";
import { receivedInvitationsRoutes } from "./modules/businesses/received-invitations.routes.ts";
import { clientsRoutes } from "./modules/clients/clients.routes.ts";
import { exchangeRatesRoutes } from "./modules/inventory/exchange-rates.routes.ts";
import { materialsRoutes } from "./modules/inventory/materials.routes.ts";
import { purchasesRoutes } from "./modules/inventory/purchases.routes.ts";
import { stockOutsRoutes } from "./modules/inventory/stock-outs.routes.ts";
import { suppliersRoutes } from "./modules/inventory/suppliers.routes.ts";
import { ordersRoutes } from "./modules/orders/orders.routes.ts";
import { paymentsRoutes } from "./modules/payments/payments.routes.ts";
import { productsRoutes } from "./modules/products/products.routes.ts";
import { usersRoutes } from "./modules/users/users.routes.ts";

const app = new Hono()
  .get("/health", (c) => c.json({ status: "ok" }))
  .route("/", usersRoutes)
  .route("/", businessesRoutes)
  .route("/", membersRoutes)
  .route("/", invitationsRoutes)
  .route("/", receivedInvitationsRoutes)
  .route("/", exchangeRatesRoutes)
  .route("/", materialsRoutes)
  .route("/", purchasesRoutes)
  .route("/", stockOutsRoutes)
  .route("/", suppliersRoutes)
  .route("/", productsRoutes)
  .route("/", clientsRoutes)
  .route("/", ordersRoutes)
  .route("/", paymentsRoutes);

app.notFound((c) =>
  c.json({ error: { code: "not_found", message: "Not found" } }, 404),
);

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json(
      { error: { code: "http_error", message: error.message } },
      error.status,
    );
  }

  if (error instanceof BusinessError) return c.json(error.body, error.status);

  console.error(error);
  return c.json(
    { error: { code: "internal_error", message: "Internal error" } },
    500,
  );
});

export type AppType = typeof app;
export default app;
