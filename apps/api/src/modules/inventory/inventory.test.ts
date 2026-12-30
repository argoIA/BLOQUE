import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { prepareRate } from "./ratesOn.ts";

const rpc = vi.hoisted(() => vi.fn());
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const id = "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022";
const garlic = "9a1c4f0e-7d52-4b8e-a3f6-0c5e8b2d4a33";
const correctedLine = { materialId: garlic, packaging: "sack", content: "10", packages: "2", price: "42.50" };
const line = { ...correctedLine, name: "Ajo", measure: "kg" };
const payment = {
  purchasedOn: "2026-12-28",
  supplierName: " Agro ",
  currency: "USD",
  rateKind: null,
  rate: null,
};
const purchase = { id, ...payment, lines: [line] };
const stockOut = { id, materialId: garlic, quantity: "1.50", reason: "damaged", note: " ", takenOn: "2026-12-28" };
const correction = { ...payment, version: 3, lines: [correctedLine] };

vi.mock("./ratesOn.ts");
vi.mock("@supabase/supabase-js", async (original) => ({
  ...(await original<typeof import("@supabase/supabase-js")>()),
  createClient: () => ({
    rpc,
    auth: {
      getClaims: async (token: string) =>
        token === "maria-token"
          ? { data: { claims: { sub: "maria-id", role: "authenticated" } }, error: null }
          : { data: null, error: new Error("invalid token") },
    },
  }),
}));

const answer = (data: unknown, error: unknown = null) => {
  const result = { data, error };
  rpc.mockReturnValue(Object.assign(Promise.resolve(result), { select: async () => result }));
};
const refuse = (code: string, details?: unknown) =>
  answer(null, { code, message: "refused", details: details ? JSON.stringify(details) : null });
const send = (method: string, path: string, body?: unknown, token = "maria-token") =>
  app.request(`/businesses/${businessId}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  answer(2);
});

test("INV-14: a purchase says under which id each material was saved", async () => {
  answer({ version: 1, materials: [{ sent_id: garlic, id }] });
  const response = await send("POST", "/purchases", purchase);

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ purchase: { id, version: 1, materials: [{ sentId: garlic, id }] } });
  expect(rpc).toHaveBeenCalledWith("add_purchase", expect.objectContaining({
    target_business_id: businessId,
    supplier_name: "Agro",
    new_lines: [{ material_id: garlic, name: "Ajo", measure: "kg", packaging: "sack", content: "10", packages: "2", price: "42.5" }],
  }));
  expect(prepareRate).toHaveBeenCalledOnce();
});

test.each([
  ["INV-07: a zero price", { lines: [{ ...line, price: "0.00" }] }],
  ["INV-07: a negative quantity", { lines: [{ ...line, packages: "-1" }] }],
  ["INV-05: a price as a number", { lines: [{ ...line, price: 42.5 }] }],
  ["INV-05: seven decimals", { lines: [{ ...line, price: "1.1234567" }] }],
  ["INV-05: a million millions", { lines: [{ ...line, price: "1000000000000" }] }],
  ["INV-08: a day that does not exist", { purchasedOn: "2026-02-31" }],
  ["INV-09: bolívares without a rate", { currency: "VES" }],
  ["INV-09: dollars with a rate", { rateKind: "bcv_usd" }],
  ["INV-09: another rate that is not written", { currency: "VES", rateKind: "custom" }],
  ["INV-09: a published rate that is written", { currency: "VES", rateKind: "bcv_usd", rate: "500" }],
  ["INV-01: loose with a content", { lines: [{ ...line, packaging: "loose" }] }],
  ["INV-01: an empty name", { lines: [{ ...line, name: " " }] }],
])("%s is rejected", async (_, change) => {
  const response = await send("POST", "/purchases", { ...purchase, ...change });

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: { code: "invalid_data", message: "Invalid data" } });
  expect(rpc).not.toHaveBeenCalled();
});

test.each([
  ["INV-15: another reason needs a note", { reason: "other" }],
  ["INV-07: nothing is not taken out", { quantity: "0" }],
])("%s", async (_, change) => {
  expect((await send("POST", "/stock-outs", { ...stockOut, ...change })).status).toBe(400);
});

test("INV-16: it says how much is left", async () => {
  refuse("BQ010", { material_id: garlic, reason: "not_enough", available: 58.5, gone: 80, short_on: "2026-12-28" });
  const response = await send("POST", "/stock-outs", stockOut);

  expect(response.status).toBe(409);
  expect((await response.json()).error).toMatchObject({
    code: "not_enough_stock",
    details: { materialId: garlic, reason: "not_enough", available: "58.5", gone: "80", shortOn: "2026-12-28" },
  });
});

test.each([
  ["BQ002", 404, "not_found"],
  ["BQ003", 403, "owner_required"],
  ["BQ011", 409, "stale_version"],
  ["BQ012", 409, "already_cancelled"],
  ["BQ013", 409, "name_taken"],
  ["BQ014", 409, "measure_mismatch"],
  ["BQ015", 409, "material_in_use"],
  ["BQ016", 409, "material_archived"],
  ["BQ017", 400, "future_date"],
  ["BQ018", 409, "rate_missing"],
  ["BQ019", 409, "nothing_to_undo"],
  ["BQ020", 400, "lines_required"],
  ["BQ021", 400, "repeated_material"],
  ["BQ022", 409, "id_reused"],
  ["23514", 400, "invalid_data"],
])("%s answers %i %s", async (code, status, expected) => {
  refuse(code);
  const response = await send("POST", "/purchases", purchase);

  expect(response.status).toBe(status);
  expect((await response.json()).error.code).toBe(expected);
});

test("an unknown failure tells nothing about the database", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  refuse("XX000");

  expect(await (await send("POST", "/purchases", purchase)).json()).toEqual({
    error: { code: "internal_error", message: "Internal error" },
  });
});

test.each([
  ["PUT", `/purchases/${id}`, correction, "correct_purchase"],
  ["PATCH", `/purchases/${id}`, { version: 3, status: "cancelled" }, "cancel_purchase"],
  ["POST", `/purchases/${id}/undo`, { version: 3 }, "undo_purchase"],
  ["PATCH", `/stock-outs/${id}`, { version: 3, quantity: "4" }, "correct_stock_out"],
  ["PATCH", `/stock-outs/${id}`, { version: 3, status: "cancelled" }, "cancel_stock_out"],
  ["POST", `/stock-outs/${id}/undo`, { version: 3 }, "undo_stock_out"],
  ["PUT", `/materials/${id}`, { version: 3, name: "Ajo", lowStockAt: null }, "update_material"],
  ["PATCH", `/materials/${id}`, { version: 3, status: "archived" }, "archive_material"],
  ["PATCH", `/materials/${id}`, { version: 3, status: "active" }, "restore_material"],
])("INV-23: %s %s sends the version it saw", async (method, path, body, operation) => {
  expect((await send(method, path, body, "forged")).status).toBe(401);
  expect((await send(method, path, { ...body, version: undefined })).status).toBe(400);
  expect(rpc).not.toHaveBeenCalled();
  expect((await send(method, path, body)).status).toBe(200);
  expect(rpc).toHaveBeenCalledWith(operation, expect.objectContaining({ expected_version: 3 }));
});

test("INV-31: a seller receives what is left and nothing about costs", async () => {
  answer([{ id, name: "Ajo", measure: "kg", status: "active", stock: "58.500",
    stock_after_purchase: "100.0", is_low: false, version: null,
    low_stock_at: null, average_cost: null, stock_value: null, packaging: null, content: null }]);

  expect(await (await send("GET", "/materials")).json()).toEqual({
    materials: [{ id, name: "Ajo", measure: "kg", status: "active", stock: "58.5", stockAfterPurchase: "100",
      isLow: false }],
  });
});

test("INV-32: it tells which changes are already saved", async () => {
  answer([{ id }]);

  expect((await send("GET", "/saved-changes", undefined, "forged")).status).toBe(401);
  expect(await (await send("GET", "/saved-changes")).json()).toEqual({ ids: [id] });
  expect(rpc).toHaveBeenCalledWith("find_saved_changes", { target_business_id: businessId });
});

test("ids that are not ids are not found", async () => {
  expect((await send("GET", "/purchases/1")).status).toBe(404);
});
