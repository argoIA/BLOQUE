import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { businessesRoutes } from "./modules/businesses/businesses.routes.ts";
import { invitationsRoutes } from "./modules/businesses/invitations.routes.ts";
import { membersRoutes } from "./modules/businesses/members.routes.ts";
import { receivedInvitationsRoutes } from "./modules/businesses/received-invitations.routes.ts";
import { exchangeRatesRoutes } from "./modules/inventory/exchange-rates.routes.ts";
import { usersRoutes } from "./modules/users/users.routes.ts";

const app = new Hono()
  .get("/health", (c) => c.json({ status: "ok" }))
  .route("/", usersRoutes)
  .route("/", businessesRoutes)
  .route("/", membersRoutes)
  .route("/", invitationsRoutes)
  .route("/", receivedInvitationsRoutes)
  .route("/", exchangeRatesRoutes);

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

  console.error(error);
  return c.json(
    { error: { code: "internal_error", message: "Internal error" } },
    500,
  );
});

export type AppType = typeof app;
export default app;
