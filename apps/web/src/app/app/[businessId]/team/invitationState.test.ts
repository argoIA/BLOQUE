import { expect, test } from "vitest";
import { describeInvitation, problemsFirst } from "./invitationState";
import { sentNotice } from "./notices";
import type { InvitationResult } from "./team";

const now = new Date("2026-12-28T12:00:00Z");
const describe = (expiresAt: string, emailed = true) => describeInvitation({ expiresAt, emailed }, now);

test.each([
  ["2027-01-04T11:59:59Z", "current", "Vence en 7 días", "4 ene 2027"],
  ["2026-12-28T13:00:00Z", "current", "Vence en 1 día", "28 dic"],
  ["2026-12-28T12:00:00Z", "expired", "Venció hace menos de 1 día", "28 dic"],
  ["2026-12-26T11:00:00Z", "expired", "Venció hace 2 días", "26 dic"],
])("TEAM-12: an invitation until %s is %s", (expiresAt, state, when, day) => {
  expect(describe(expiresAt)).toEqual({ state, when, day });
});

test("TEAM-11: an invitation whose email was not sent is failed", () => {
  expect(describe("2027-01-04T12:00:00Z", false)).toEqual({ state: "failed", when: "No se pudo enviar", day: "28 dic" });
});

test("TEAM-13: failed invitations go first, then the expired ones, and each group keeps its order", () => {
  const states = ["current", "expired", "failed", "current", "failed", "expired"] as const;
  const invitations = states.map((state, id) => ({ id, state }));

  expect(problemsFirst(invitations).map(({ id }) => id)).toEqual([2, 4, 1, 5, 0, 3]);
  expect(invitations.map(({ id }) => id)).toEqual([0, 1, 2, 3, 4, 5]);
});

const results = (...outcomes: InvitationResult["outcome"][]) =>
  outcomes.map((outcome): InvitationResult => ({ id: "1", email: "ana@x.com", role: "seller", outcome }));

test.each([
  [results("sent"), "success", "Enviamos 1 invitación.", "Vence en 7 días."],
  [results("sent", "sent"), "success", "Enviamos 2 invitaciones.", "Vencen en 7 días."],
  [
    results("sent", "failed"),
    "warning",
    "Enviamos 1 invitación.",
    "Vence en 7 días. 1 no se pudo enviar. Puedes reenviar desde la tabla.",
  ],
  [
    results("already_member"),
    "warning",
    "No enviamos ninguna invitación.",
    "1 persona ya tenía invitación o acceso.",
  ],
])("TEAM-37: the notice tells what was sent and what was not", (sent, tone, title, text) => {
  expect(sentNotice(sent)).toEqual({ tone, title, text });
});
