import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { sendMail } from "../../lib/mail.ts";
import { cancelInvitation, inviteMember } from "./invitations.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const invitation = {
  id: "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022",
  email: "luis@example.com",
  role: "seller" as const,
  expiresAt: "2026-12-31T12:00:00+00:00",
};
const invited = { invitation, businessName: "Distribuidora Caracas", renewed: false };
const luis = { email: "luis@example.com", role: "seller" };

vi.mock("./invitations.repository.ts");
vi.mock("../../lib/mail.ts");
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

function send(method: string, path: string, body: unknown, token = "maria-token") {
  return app.request(path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

const invitationsPath = `/businesses/${businessId}/invitations`;
const invite = (body: unknown, token?: string) => send("POST", invitationsPath, body, token);
const cancel = (body: unknown = { status: "cancelled" }, token?: string) =>
  send("PATCH", `${invitationsPath}/${invitation.id}`, body, token);

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.stubEnv("WEB_URL", "http://localhost:4000");
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(inviteMember).mockResolvedValue(invited);
  vi.mocked(cancelInvitation).mockResolvedValue("cancelled");
});

test("without a session nobody invites or cancels", async () => {
  expect((await invite(luis, "forged-token")).status).toBe(401);
  expect((await cancel(undefined, "forged-token")).status).toBe(401);
  expect(inviteMember).not.toHaveBeenCalled();
  expect(cancelInvitation).not.toHaveBeenCalled();
});

test("TEAM-11: the invitation is saved and emailed with the business and the role", async () => {
  const response = await invite({ email: " Luis@Example.com ", role: "seller" });

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ invitation });
  expect(inviteMember).toHaveBeenCalledWith(session, businessId, luis);
  expect(sendMail).toHaveBeenCalledWith(
    expect.objectContaining({
      to: "luis@example.com",
      subject: "Distribuidora Caracas te invita como vendedor",
      text: expect.stringContaining(`http://localhost:4000/invitations/${invitation.id}`),
    }),
  );
});

test("TEAM-11: the business name cannot inject HTML into the email", async () => {
  vi.mocked(inviteMember).mockResolvedValue({ ...invited, businessName: '<a href="x">Ajo & Sal</a>' });
  await invite(luis);

  const html = vi.mocked(sendMail).mock.calls[0]?.[0].html;
  expect(html).toContain("&lt;a href=&quot;x&quot;&gt;Ajo &amp; Sal&lt;/a&gt;");
  expect(html).not.toContain('<a href="x">');
});

test("TEAM-13: a current invitation is sent again with its own role", async () => {
  vi.mocked(inviteMember).mockResolvedValue({ ...invited, renewed: true });
  const response = await invite({ ...luis, role: "owner" });

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ invitation });
  expect(vi.mocked(sendMail).mock.calls[0]?.[0].subject).toContain("como vendedor");
});

test.each([
  ["TEAM-09: a seller", "owner-required", 403, "owner_required"],
  ["TEAM-14: inviting an active member", "already-member", 409, "already_member"],
  ["someone outside the business", "not-found", 404, "not_found"],
] as const)("%s is rejected and nothing is sent", async (_, result, status, code) => {
  vi.mocked(inviteMember).mockResolvedValue(result);
  const response = await invite(luis);

  expect(response.status).toBe(status);
  expect((await response.json()).error.code).toBe(code);
  expect(sendMail).not.toHaveBeenCalled();
});

test("TEAM-11: when the email fails, the owner is told", async () => {
  vi.mocked(sendMail).mockRejectedValue(new Error("mail down"));
  const response = await invite(luis);

  expect(response.status).toBe(502);
  expect((await response.json()).error.code).toBe("email_not_sent");
});

test.each([
  ["a missing email", { role: "seller" }],
  ["an invalid email", { ...luis, email: "luis" }],
  ["a missing role", { email: luis.email }],
  ["an unknown role", { ...luis, role: "driver" }],
])("TEAM-11: %s is rejected", async (_, body) => {
  expect((await invite(body)).status).toBe(400);
  expect(inviteMember).not.toHaveBeenCalled();
});

test("an id that is not valid is not found", async () => {
  expect((await send("POST", "/businesses/1/invitations", luis)).status).toBe(404);
  expect((await send("PATCH", `${invitationsPath}/1`, { status: "cancelled" })).status).toBe(404);
});

test("TEAM-16: an owner cancels a pending invitation", async () => {
  const response = await cancel();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ invitation: { id: invitation.id, status: "cancelled" } });
  expect(cancelInvitation).toHaveBeenCalledWith(session, businessId, invitation.id);
});

test.each([
  ["TEAM-09: a seller", "owner-required", 403, "owner_required"],
  ["TEAM-16: cancelling an accepted invitation", "already-accepted", 409, "already_accepted"],
  ["an invitation from another business", "not-found", 404, "not_found"],
] as const)("%s cannot cancel", async (_, result, status, code) => {
  vi.mocked(cancelInvitation).mockResolvedValue(result);
  const response = await cancel();

  expect(response.status).toBe(status);
  expect((await response.json()).error.code).toBe(code);
});

test("TEAM-16: the only allowed change is to cancel", async () => {
  expect((await cancel({ status: "accepted" })).status).toBe(400);
  expect(cancelInvitation).not.toHaveBeenCalled();
});
