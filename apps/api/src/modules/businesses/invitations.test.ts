import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { sendMails } from "../../lib/mail.ts";
import { cancelInvitation, findInvitations, markEmailed, saveInvitations } from "./invitations.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const invitation = {
  id: "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022",
  email: "luis@example.com",
  role: "seller" as const,
  expiresAt: "2026-12-31T12:00:00+00:00",
};
const luis = { id: invitation.id, email: invitation.email, role: invitation.role };
const ana = { id: "9a1c4f0e-7d52-4b8e-a3f6-0c5e8b2d4a33", email: "ana@example.com", role: "owner" as const };
const businessName = "Distribuidora Caracas";
const toSend = (item: typeof luis | typeof ana) => ({ ...item, businessName, outcome: "to_send" as const });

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
const invite = (invitations: unknown, token?: string) => send("POST", invitationsPath, { invitations }, token);
const list = () => app.request(invitationsPath, { headers: { Authorization: "Bearer maria-token" } });
const cancel = (body: unknown = { status: "cancelled" }, token?: string) =>
  send("PATCH", `${invitationsPath}/${invitation.id}`, body, token);

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.stubEnv("WEB_URL", "http://localhost:4000");
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(saveInvitations).mockResolvedValue([toSend(luis)]);
  vi.mocked(sendMails).mockImplementation(async (mails) => mails.map(() => true));
  vi.mocked(markEmailed).mockResolvedValue();
  vi.mocked(cancelInvitation).mockResolvedValue("cancelled");
});

test("without a session nobody invites or cancels", async () => {
  expect((await invite([luis], "forged-token")).status).toBe(401);
  expect((await cancel(undefined, "forged-token")).status).toBe(401);
  expect(saveInvitations).not.toHaveBeenCalled();
  expect(cancelInvitation).not.toHaveBeenCalled();
});

test("TEAM-11: the invitation is saved, emailed with the business and the role, and marked", async () => {
  const response = await invite([{ ...luis, email: " Luis@Example.com " }]);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ invitations: [{ ...luis, outcome: "sent" }] });
  expect(saveInvitations).toHaveBeenCalledWith(session, businessId, [luis]);
  expect(sendMails).toHaveBeenCalledWith([
    expect.objectContaining({
      to: "luis@example.com",
      subject: "Distribuidora Caracas te invita como vendedor",
      text: expect.stringContaining(`http://localhost:4000/invitations/${luis.id}`),
    }),
  ]);
  expect(markEmailed).toHaveBeenCalledWith(session, businessId, [luis.id]);
});

test("TEAM-11: the business name cannot inject HTML into the email", async () => {
  vi.mocked(saveInvitations).mockResolvedValue([{ ...toSend(luis), businessName: '<a href="x">Ajo & Sal</a>' }]);
  await invite([luis]);

  const html = vi.mocked(sendMails).mock.calls[0]?.[0][0]?.html;
  expect(html).toContain("&lt;a href=&quot;x&quot;&gt;Ajo &amp; Sal&lt;/a&gt;");
  expect(html).not.toContain('<a href="x">');
});

test("TEAM-37: when one email fails, the others are sent and only they are marked", async () => {
  vi.mocked(saveInvitations).mockResolvedValue([toSend(luis), toSend(ana)]);
  vi.mocked(sendMails).mockResolvedValue([false, true]);
  const response = await invite([luis, ana]);

  expect(await response.json()).toEqual({
    invitations: [
      { ...luis, outcome: "failed" },
      { ...ana, outcome: "sent" },
    ],
  });
  expect(markEmailed).toHaveBeenCalledWith(session, businessId, [ana.id]);
});

test("TEAM-37: when the mail server is down, every invitation is saved as failed", async () => {
  vi.mocked(sendMails).mockRejectedValue(new Error("mail down"));

  expect(await (await invite([luis])).json()).toEqual({ invitations: [{ ...luis, outcome: "failed" }] });
  expect(markEmailed).not.toHaveBeenCalled();
});

test.each([
  ["TEAM-13: a current invitation", "already_invited"],
  ["TEAM-14: an active member", "already_member"],
  ["TEAM-37: an invitation that was already sent", "sent"],
] as const)("%s gets no other email", async (_, outcome) => {
  vi.mocked(saveInvitations).mockResolvedValue([{ ...toSend(luis), outcome }]);
  const response = await invite([luis]);

  expect(await response.json()).toEqual({ invitations: [{ ...luis, outcome }] });
  expect(sendMails).not.toHaveBeenCalled();
  expect(markEmailed).not.toHaveBeenCalled();
});

test("TEAM-37: a sent invitation is reported as sent even if marking it fails", async () => {
  vi.mocked(markEmailed).mockRejectedValue(new Error("database down"));

  expect(await (await invite([luis])).json()).toEqual({ invitations: [{ ...luis, outcome: "sent" }] });
});

test.each([
  ["TEAM-09: a seller", "owner-required", 403, "owner_required"],
  ["someone outside the business", "not-found", 404, "not_found"],
] as const)("%s neither invites nor sees the invitations", async (_, result, status, code) => {
  vi.mocked(saveInvitations).mockResolvedValue(result);
  vi.mocked(findInvitations).mockResolvedValue(result);

  for (const response of [await invite([luis]), await list()]) {
    expect(response.status).toBe(status);
    expect((await response.json()).error.code).toBe(code);
  }
  expect(sendMails).not.toHaveBeenCalled();
});

test.each([
  ["an empty list", []],
  ["a missing email", [{ ...luis, email: undefined }]],
  ["an invalid email", [{ ...luis, email: "luis" }]],
  ["a missing role", [{ ...luis, role: undefined }]],
  ["an unknown role", [{ ...luis, role: "driver" }]],
  ["the same email twice", [luis, { ...ana, email: "LUIS@example.com" }]],
  ["more than 100 people", Array.from({ length: 101 }, (_, index) => ({ ...luis, email: `p${index}@example.com` }))],
])("TEAM-37: %s is rejected", async (_, invitations) => {
  expect((await invite(invitations)).status).toBe(400);
  expect(saveInvitations).not.toHaveBeenCalled();
});

test("TEAM-31: an owner sees the pending invitations", async () => {
  vi.mocked(findInvitations).mockResolvedValue([{ ...invitation, emailed: false }]);
  const response = await list();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ invitations: [{ ...invitation, emailed: false }] });
});

test("an id that is not valid is not found", async () => {
  expect((await send("POST", "/businesses/1/invitations", { invitations: [luis] })).status).toBe(404);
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
