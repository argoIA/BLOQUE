import { beforeEach, expect, test, vi } from "vitest";
import app from "../../app.ts";
import { changeMember, findMembers } from "./members.repository.ts";

const session = { userId: "maria-id", token: "maria-token" };
const businessId = "0b7f3c52-6c1e-4d0c-9a55-3f0a5b1f2c11";
const luis = {
  id: "5d0f8a3e-2b7c-4c1a-8e64-91c2d7b3f022",
  firstName: "Luis",
  lastName: "Pérez",
  profileColor: "teal" as const,
  email: "luis@example.com",
  role: "seller" as const,
  you: false,
  clientCount: 2,
};
const membersPath = `/businesses/${businessId}/members`;

vi.mock("./members.repository.ts");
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

const list = (token = "maria-token") => app.request(membersPath, { headers: { Authorization: `Bearer ${token}` } });
const change = (body: unknown, token = "maria-token", path = `${membersPath}/${luis.id}`) =>
  app.request(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.resetAllMocks();
  vi.mocked(findMembers).mockResolvedValue([luis]);
  vi.mocked(changeMember).mockResolvedValue("changed");
});

test("without a session nobody sees or changes the team", async () => {
  expect((await list("forged-token")).status).toBe(401);
  expect((await change({ role: "owner" }, "forged-token")).status).toBe(401);
  expect(findMembers).not.toHaveBeenCalled();
  expect(changeMember).not.toHaveBeenCalled();
});

test("TEAM-31: a member sees the team", async () => {
  const response = await list();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ members: [luis] });
  expect(findMembers).toHaveBeenCalledWith(session, businessId);
});

test("TEAM-31: someone outside the business does not see it", async () => {
  vi.mocked(findMembers).mockResolvedValue("not-found");
  expect((await list()).status).toBe(404);
});

test.each([
  ["TEAM-27: an owner promotes a seller", { role: "owner" }],
  ["TEAM-28: an owner steps down", { role: "seller" }],
  ["TEAM-21: an owner removes a member", { status: "inactive" }],
  ["CLI-07: and says who receives the clients", { status: "inactive", clientsGoTo: businessId }],
])("%s", async (_, body) => {
  const response = await change(body);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ member: { id: luis.id, ...body } });
  expect(changeMember).toHaveBeenCalledWith(session, businessId, luis.id, body);
});

test.each([
  ["TEAM-09: a seller changing the team", "owner-required", 403, "owner_required"],
  ["TEAM-28: changing another owner", "owner-protected", 403, "owner_protected"],
  ["TEAM-24: losing the last owner", "last-owner", 409, "last_owner"],
  ["CLI-07: giving the clients to who cannot receive them", "seller-unavailable", 409, "seller_unavailable"],
  ["a member from another business", "not-found", 404, "not_found"],
] as const)("%s is rejected", async (_, result, status, code) => {
  vi.mocked(changeMember).mockResolvedValue(result);
  const response = await change({ status: "inactive" });

  expect(response.status).toBe(status);
  expect((await response.json()).error.code).toBe(code);
});

test.each([
  ["an empty change", {}],
  ["CLI-07: giving the clients away without leaving", { role: "seller", clientsGoTo: businessId }],
  ["an unknown role", { role: "driver" }],
  ["TEAM-23: bringing someone back without an invitation", { status: "active" }],
  ["two changes at once", { role: "owner", status: "inactive" }],
])("%s is not valid", async (_, body) => {
  expect((await change(body)).status).toBe(400);
  expect(changeMember).not.toHaveBeenCalled();
});

test("an id that is not valid is not found", async () => {
  expect((await change({ role: "owner" }, "maria-token", `${membersPath}/1`)).status).toBe(404);
});
