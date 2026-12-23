import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { findProfile, saveProfile } from "./users.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };

vi.mock("./users.repository.ts");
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

const maria = { firstName: "María", lastName: "López", profileColor: "violet" };

function put(body: unknown, token = "maria-token") {
  return app.request("/me/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.clearAllMocks();
});

test("TEAM-10: without a session nobody reads or edits a profile", async () => {
  expect((await app.request("/me/profile")).status).toBe(401);
  expect((await put(maria, "forged-token")).status).toBe(401);
  expect(saveProfile).not.toHaveBeenCalled();
});

test("TEAM-04: the first time there is no profile", async () => {
  vi.mocked(findProfile).mockResolvedValue(null);
  const response = await app.request("/me/profile", { headers: { Authorization: "Bearer maria-token" } });

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ profile: null });
  expect(findProfile).toHaveBeenCalledWith(session);
});

test.each([
  ["TEAM-04: an empty last name", { ...maria, lastName: "" }],
  ["TEAM-04: a first name with only spaces", { ...maria, firstName: "   " }],
  ["TEAM-04: a missing last name", { firstName: "María", profileColor: "violet" }],
  ["TEAM-30: an unknown color", { ...maria, profileColor: "red" }],
])("%s is rejected", async (_, body) => {
  const response = await put(body);

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: { code: "invalid_data", message: "Invalid profile" } });
  expect(saveProfile).not.toHaveBeenCalled();
});

test("TEAM-04 and TEAM-30: saves the trimmed name and the color", async () => {
  const response = await put({ ...maria, firstName: "  María " });

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ profile: maria });
  expect(saveProfile).toHaveBeenCalledWith(session, maria);
});

test("TEAM-10: the user comes from the token, never from the request", async () => {
  await put({ ...maria, id: "luis-id", userId: "luis-id" });

  expect(saveProfile).toHaveBeenCalledWith(session, maria);
});
