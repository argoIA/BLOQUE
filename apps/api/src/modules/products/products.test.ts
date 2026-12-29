import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { changeProductStatus, createProduct, updateProduct } from "./products.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const id = "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022";
const garlic = "9a1c4f0e-7d52-4b8e-a3f6-0c5e8b2d4a33";
const content = { name: "Malla de ajo", price: "0.7", materials: [{ materialId: garlic, quantity: "0.105" }] };

vi.mock("./products.repository.ts");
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

const send = (method: string, path: string, body: unknown, token = "maria-token") =>
  app.request(`/businesses/${businessId}/products${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  vi.mocked(createProduct).mockResolvedValue(1);
  vi.mocked(updateProduct).mockResolvedValue(3);
  vi.mocked(changeProductStatus).mockResolvedValue(3);
});

test("PROD-01: a product is created", async () => {
  const response = await send("POST", "", { id, ...content, price: "0.70" });

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ product: { id, version: 1 } });
  expect(createProduct).toHaveBeenCalledWith(session, businessId, { id, ...content });
});

test.each([
  ["PROD-01: a price of zero", { price: "0.00" }],
  ["PROD-01: a price with three decimals", { price: "0.701" }],
  ["PROD-01: an empty name", { name: " " }],
  ["PROD-02: a quantity of zero", { materials: [{ materialId: garlic, quantity: "0" }] }],
])("%s is rejected", async (_, change) => {
  expect((await send("POST", "", { id, ...content, ...change })).status).toBe(400);
  expect(createProduct).not.toHaveBeenCalled();
});

test("PROD-13: a change sends the version it saw", async () => {
  expect((await send("PUT", `/${id}`, content)).status).toBe(400);
  expect(await (await send("PUT", `/${id}`, { ...content, version: 2 })).json()).toEqual({ product: { id, version: 3 } });
  expect(updateProduct).toHaveBeenCalledWith(session, businessId, id, { ...content, version: 2 });
});

test("PROD-08: a product is no longer sold and comes back", async () => {
  await send("PATCH", `/${id}`, { version: 2, status: "archived" });
  expect(changeProductStatus).toHaveBeenCalledWith(session, businessId, id, { version: 2, status: "archived" });
  expect((await send("PATCH", `/${id}`, { version: 2, status: "deleted" })).status).toBe(400);
});

test("without a session nobody changes products", async () => {
  expect((await send("POST", "", { id, ...content }, "forged")).status).toBe(401);
  expect(createProduct).not.toHaveBeenCalled();
});
