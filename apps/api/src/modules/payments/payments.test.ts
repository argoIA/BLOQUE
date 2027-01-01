import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { explainError } from "../../lib/businessError.ts";
import { prepareRate } from "../inventory/ratesOn.ts";
import { cancelPayment, findPayments, registerPayment } from "./payments.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const id = "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022";
const payment = {
  id,
  orderId: "9a1c4f0e-7d52-4b8e-a3f6-0c5e8b2d4a33",
  isWhole: false,
  amount: "100",
  currency: "USD",
  rateKind: null,
  rate: null,
  method: "transfer",
  paidOn: "2026-12-31",
};

vi.mock("./payments.repository.ts");
vi.mock("../inventory/ratesOn.ts");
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
  app.request(`/businesses/${businessId}/payments${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  vi.mocked(findPayments).mockResolvedValue([]);
  vi.mocked(registerPayment).mockResolvedValue({ version: 1, value: "100", owed: "80" });
  vi.mocked(cancelPayment).mockResolvedValue(2);
});

test("PAY-02: a payment is registered and says what is still owed", async () => {
  const response = await send("POST", "", { ...payment, amount: "100.00" });

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ payment: { id, version: 1, value: "100", owed: "80" } });
  expect(registerPayment).toHaveBeenCalledWith(session, businessId, payment);
});

test("PAY-04: the rate of that day is looked up before saving", async () => {
  await send("POST", "", { ...payment, currency: "VES", rateKind: "bcv_usd" });
  expect(prepareRate).toHaveBeenCalledWith(session, "bcv_usd", "2026-12-31");
});

test.each([
  ["no amount", { amount: "0" }],
  ["three decimals", { amount: "1.005" }],
  ["bolivars without a rate", { currency: "VES" }],
  ["dollars with a rate", { rateKind: "bcv_usd" }],
  ["another method", { method: "crypto" }],
])("PAY-03 and PAY-04: %s is rejected", async (_, change) => {
  expect((await send("POST", "", { ...payment, ...change })).status).toBe(400);
  expect(registerPayment).not.toHaveBeenCalled();
});

test("PAY-02: it says what is owed when the payment is more", async () => {
  vi.mocked(registerPayment).mockRejectedValue(explainError({ code: "BQ029", details: '{"owed":"80.00"}' }));
  const response = await send("POST", "", payment);

  expect(response.status).toBe(409);
  expect((await response.json()).error).toMatchObject({ code: "more_than_owed", details: { owed: "80.00" } });
});

test("PAY-07: a payment is cancelled with the version it was seen in", async () => {
  expect((await send("POST", `/${id}/cancellation`, {})).status).toBe(400);
  expect(await (await send("POST", `/${id}/cancellation`, { version: 1 })).json()).toEqual({ payment: { id, version: 2 } });
});

test("PAY-08: without a session nobody sees or registers payments", async () => {
  expect((await send("GET", "")).status).toBe(200);
  expect((await send("GET", "", undefined, "forged")).status).toBe(401);
  expect((await send("POST", "", payment, "forged")).status).toBe(401);
  expect(registerPayment).not.toHaveBeenCalled();
});
