import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { explainError } from "../../lib/businessError.ts";
import { cancelOrder, createOrder, deliverOrder, findOrder, findOrders, updateOrder } from "./orders.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const id = "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022";
const clientId = "9a1c4f0e-7d52-4b8e-a3f6-0c5e8b2d4a33";
const line = { productId: clientId, quantity: 50, price: "1.2" };
const order = { id, clientId, lines: [line] };

vi.mock("./orders.repository.ts");
vi.mock("@supabase/supabase-js", async (original) => ({
  ...(await original<typeof import("@supabase/supabase-js")>()),
  createClient: () => ({
    auth: {
      getClaims: async (token: string) =>
        token === "maria-token"
          ? { data: { claims: { sub: "maria-id", role: "authenticated" } }, error: null }
          : { data: null, error: new Error("invalid token") },
    },
  }),
}));

const send = (method: string, path: string, body?: unknown, token = "maria-token") =>
  app.request(`/businesses/${businessId}/orders${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  vi.mocked(findOrders).mockResolvedValue([]);
  vi.mocked(findOrder).mockResolvedValue({ orderedTotal: "60", lines: [], events: [] });
  vi.mocked(createOrder).mockResolvedValue({ version: 1, code: "SEA-1" });
  vi.mocked(updateOrder).mockResolvedValue(2);
  vi.mocked(deliverOrder).mockResolvedValue(2);
  vi.mocked(cancelOrder).mockResolvedValue(2);
});

test("ORD-16: a member reads the orders and one of them", async () => {
  expect(await (await send("GET", "")).json()).toEqual({ orders: [] });
  expect((await (await send("GET", `/${id}`)).json()).order.orderedTotal).toBe("60");
  expect(findOrder).toHaveBeenCalledWith(session, businessId, id);
});

test("ORD-07: an order is created and the server gives its number", async () => {
  const response = await send("POST", "", { ...order, lines: [{ ...line, price: "1.20" }] });

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ order: { id, version: 1, code: "SEA-1" } });
  expect(createOrder).toHaveBeenCalledWith(session, businessId, order);
});

test.each([
  ["no products", []],
  ["a quantity of zero", [{ ...line, quantity: 0 }]],
  ["half a unit", [{ ...line, quantity: 1.5 }]],
  ["the same product twice", [line, line]],
])("ORD-01: %s is rejected", async (_, lines) => {
  expect((await send("POST", "", { ...order, lines })).status).toBe(400);
  expect((await send("PUT", `/${id}`, { version: 1, lines })).status).toBe(400);
  expect(createOrder).not.toHaveBeenCalled();
  expect(updateOrder).not.toHaveBeenCalled();
});

test("ORD-14: a change sends the version it saw", async () => {
  expect((await send("PUT", `/${id}`, { lines: [line] })).status).toBe(400);
  expect(await (await send("PUT", `/${id}`, { version: 1, lines: [line] })).json()).toEqual({ order: { id, version: 2 } });
});

test("ORD-12: a product can be left without delivering", async () => {
  const delivery = {
    version: 1,
    lines: [{ productId: clientId, quantity: 0 }],
    method: null,
  };
  expect((await send("POST", `/${id}/delivery`, delivery)).status).toBe(200);
  expect(deliverOrder).toHaveBeenCalledWith(session, businessId, id, delivery);
});

test("ORD-13: cancelling needs a reason", async () => {
  expect((await send("POST", `/${id}/cancellation`, { version: 1, note: " " })).status).toBe(400);
  expect((await send("POST", `/${id}/cancellation`, { version: 1, note: "No lo quiso" })).status).toBe(200);
  expect(cancelOrder).toHaveBeenCalledWith(session, businessId, id, { version: 1, note: "No lo quiso" });
});

test("ORD-06: it says how many there are when it is not enough", async () => {
  const details = JSON.stringify({ lines: [{ product_id: clientId, name: "Malla", max: 12 }] });
  vi.mocked(createOrder).mockRejectedValue(explainError({ code: "BQ024", details }));
  const response = await send("POST", "", order);

  expect(response.status).toBe(409);
  expect((await response.json()).error).toMatchObject({
    code: "not_enough_for_order",
    details: { lines: [{ productId: clientId, name: "Malla", max: "12" }] },
  });
});

test("without a session nobody sees or changes orders", async () => {
  expect((await send("GET", "", undefined, "forged")).status).toBe(401);
  expect((await send("POST", "", order, "forged")).status).toBe(401);
  expect(createOrder).not.toHaveBeenCalled();
});
