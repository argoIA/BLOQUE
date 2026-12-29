import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { createBusiness, findBusinesses } from "./businesses.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const id = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const caracas = { id, name: "Distribuidora Caracas" };
const noTaxData = { legalName: null, taxId: null, fiscalAddress: null };

vi.mock("./businesses.repository.ts");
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

function post(body: unknown, token = "maria-token") {
  return app.request("/businesses", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  vi.mocked(createBusiness).mockResolvedValue("created");
});

test("without a session nobody creates or lists businesses", async () => {
  expect((await app.request("/businesses")).status).toBe(401);
  expect((await post(caracas, "forged-token")).status).toBe(401);
  expect(createBusiness).not.toHaveBeenCalled();
});

test("TEAM-05 and TEAM-25: the trade name is enough", async () => {
  const response = await post({ ...caracas, name: "  Distribuidora Caracas " });

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ business: caracas });
  expect(createBusiness).toHaveBeenCalledWith(session, { ...caracas, ...noTaxData });
});

test("TEAM-25: empty tax fields are saved as missing", async () => {
  await post({ ...caracas, legalName: " ", taxId: "", fiscalAddress: "" });

  expect(createBusiness).toHaveBeenCalledWith(session, { ...caracas, ...noTaxData });
});

test.each(["J-00006372-9", "j000063729", " J-000063729 "])("TEAM-06: %s is always saved the same way", async (taxId) => {
  await post({ ...caracas, taxId });

  expect(createBusiness).toHaveBeenCalledWith(session, { ...caracas, ...noTaxData, taxId: "J-00006372-9" });
});

test("TEAM-26: a RIF whose last number does not match is saved", async () => {
  expect((await post({ ...caracas, taxId: "J-00006372-1" })).status).toBe(201);
});

test.each([
  ["TEAM-05: an empty name", { ...caracas, name: "   " }],
  ["TEAM-05: a missing name", { id }],
  ["TEAM-06: a RIF with an unknown letter", { ...caracas, taxId: "X-00006372-9" }],
  ["TEAM-06: a RIF with missing numbers", { ...caracas, taxId: "J-0000637" }],
  ["TEAM-08: a missing id", { name: "Distribuidora Caracas" }],
])("%s is rejected", async (_, body) => {
  const response = await post(body);

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: { code: "invalid_data", message: "Invalid business" } });
  expect(createBusiness).not.toHaveBeenCalled();
});

test("TEAM-04: without a name nobody creates a business", async () => {
  vi.mocked(createBusiness).mockResolvedValue("profile-required");
  const response = await post(caracas);

  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ error: { code: "profile_required", message: "Complete your profile first" } });
});

test("a business that belongs to someone else is not found", async () => {
  vi.mocked(createBusiness).mockResolvedValue("not-found");

  expect((await post(caracas)).status).toBe(404);
});

test("lists the businesses of the person in the token", async () => {
  vi.mocked(findBusinesses).mockResolvedValue([{ ...caracas, role: "owner" }]);
  const response = await app.request("/businesses", { headers: { Authorization: "Bearer maria-token" } });

  expect(await response.json()).toEqual({ businesses: [{ ...caracas, role: "owner" }] });
  expect(findBusinesses).toHaveBeenCalledWith(session);
});
