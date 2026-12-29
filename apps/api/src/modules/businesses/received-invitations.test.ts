import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { acceptInvitation, findReceivedInvitations, previewInvitation } from "./received-invitations.repository.ts";

const session = { userId: "luis-id", token: "luis-token" };
const id = "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022";
const invitation = {
  id,
  businessName: "Distribuidora Caracas",
  role: "seller" as const,
  status: "pending" as const,
  expiresAt: "2026-12-31T12:00:00+00:00",
};
const preview = {
  id,
  businessName: "Distribuidora Caracas",
  invitedByName: "María López",
  email: "luis@example.com",
  role: "seller" as const,
  status: "pending" as const,
};
const member = { businessId: "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11", role: "seller" as const };

vi.mock("./received-invitations.repository.ts");
vi.mock("@supabase/supabase-js", async (original) => ({
  ...(await original<typeof import("@supabase/supabase-js")>()),
  createClient: () => ({
    auth: {
      getClaims: async (token: string) =>
        token === "luis-token"
          ? { data: { claims: { sub: "luis-id", role: "authenticated" } }, error: null }
          : { data: null, error: new Error("invalid token") },
    },
  }),
}));

function request(method: string, path: string, body?: unknown, token = "luis-token") {
  return app.request(path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
}

const accept = (body: unknown = { status: "accepted" }, token?: string) =>
  request("PATCH", `/invitations/${id}`, body, token);

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  vi.mocked(acceptInvitation).mockResolvedValue(member);
  vi.mocked(previewInvitation).mockResolvedValue(preview);
  vi.mocked(findReceivedInvitations).mockResolvedValue([invitation]);
});

test("without a session nobody lists or accepts invitations", async () => {
  expect((await request("GET", "/invitations", undefined, "forged-token")).status).toBe(401);
  expect((await accept(undefined, "forged-token")).status).toBe(401);
  expect(acceptInvitation).not.toHaveBeenCalled();
});

test("TEAM-32: lists the current invitations of the person in the token", async () => {
  const response = await request("GET", "/invitations");

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ invitations: [invitation] });
  expect(findReceivedInvitations).toHaveBeenCalledWith(session);
});

test("TEAM-34: the link shows the invitation without a session", async () => {
  const response = await app.request(`/invitations/${id}`);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ invitation: preview });
  expect(previewInvitation).toHaveBeenCalledWith(id);
});

test("TEAM-17: accepting answers with the member and its role", async () => {
  const response = await accept();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ member });
  expect(acceptInvitation).toHaveBeenCalledWith(session, id);
});

test("TEAM-17: the role in the request is ignored", async () => {
  await accept({ status: "accepted", role: "owner" });

  expect(acceptInvitation).toHaveBeenCalledWith(session, id);
});

test.each([
  ["TEAM-18: another email", "wrong-email", 403, "wrong_email"],
  ["TEAM-19: an expired or cancelled invitation", "not-valid", 409, "invitation_not_valid"],
  ["an unknown invitation", "not-found", 404, "not_found"],
] as const)("%s cannot be accepted", async (_, result, status, code) => {
  vi.mocked(acceptInvitation).mockResolvedValue(result);
  const response = await accept();

  expect(response.status).toBe(status);
  expect((await response.json()).error.code).toBe(code);
});

test.each([
  ["TEAM-19: an expired or cancelled invitation", "not-valid", 409],
  ["an unknown invitation", "not-found", 404],
] as const)("%s shows no details", async (_, result, status) => {
  vi.mocked(previewInvitation).mockResolvedValue(result);
  const response = await app.request(`/invitations/${id}`);

  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({ error: expect.anything() });
});

test("TEAM-04: without a name nobody accepts", async () => {
  vi.mocked(acceptInvitation).mockResolvedValue("profile-required");
  const response = await accept();

  expect(response.status).toBe(409);
  expect((await response.json()).error.code).toBe("profile_required");
});

test("an id that is not valid is not found", async () => {
  expect((await request("GET", "/invitations/1")).status).toBe(404);
  expect((await request("PATCH", "/invitations/1", { status: "accepted" })).status).toBe(404);
});

test("the invited person can only accept", async () => {
  expect((await accept({ status: "cancelled" })).status).toBe(400);
  expect(acceptInvitation).not.toHaveBeenCalled();
});
