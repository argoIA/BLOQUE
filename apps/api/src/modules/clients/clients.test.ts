import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { explainError } from "../../lib/businessError.ts";
import { createClient, findClients, updateClient } from "./clients.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const id = "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022";
const content = { name: "El Ávila", creditDays: 15, contactName: "Carmen", phone: null, sellerId: null };

vi.mock("./clients.repository.ts");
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
  app.request(`/businesses/${businessId}/clients${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  vi.mocked(findClients).mockResolvedValue([]);
  vi.mocked(createClient).mockResolvedValue(1);
  vi.mocked(updateClient).mockResolvedValue(3);
});

test("CLI-05: a member reads the clients", async () => {
  expect(await (await send("GET", "")).json()).toEqual({ clients: [] });
  expect(findClients).toHaveBeenCalledWith(session, businessId);
});

test("CLI-01: a client is registered and empty texts are not kept", async () => {
  const response = await send("POST", "", { id, ...content, name: " El Ávila ", phone: "  " });

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ client: { id, version: 1 } });
  expect(createClient).toHaveBeenCalledWith(session, businessId, { id, ...content });
});

test.each([
  ["CLI-01: an empty name", { name: " " }],
  ["CLI-02: a term of zero days", { creditDays: 0 }],
  ["CLI-02: a term of more than a year", { creditDays: 366 }],
  ["CLI-02: half a day", { creditDays: 1.5 }],
])("%s is rejected", async (_, change) => {
  expect((await send("POST", "", { id, ...content, ...change })).status).toBe(400);
  expect(createClient).not.toHaveBeenCalled();
});

test("CLI-10: a change sends the version it saw", async () => {
  expect((await send("PUT", `/${id}`, content)).status).toBe(400);
  expect(await (await send("PUT", `/${id}`, { ...content, version: 2 })).json()).toEqual({ client: { id, version: 3 } });
  expect(updateClient).toHaveBeenCalledWith(session, businessId, id, { ...content, version: 2 });
});

test("CLI-04: choosing someone who left is explained", async () => {
  vi.mocked(createClient).mockRejectedValue(explainError({ code: "BQ023" }));
  const response = await send("POST", "", { id, ...content, sellerId: id });

  expect(response.status).toBe(409);
  expect((await response.json()).error.code).toBe("seller_unavailable");
});

test("without a session nobody sees or changes clients", async () => {
  expect((await send("GET", "", undefined, "forged")).status).toBe(401);
  expect((await send("POST", "", { id, ...content }, "forged")).status).toBe(401);
  expect(createClient).not.toHaveBeenCalled();
});
