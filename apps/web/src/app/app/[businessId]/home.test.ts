import { expect, test } from "vitest";
import { homeFor } from "./home";

const maria = { you: true, role: "owner" as const };
const luis = { you: false, role: "seller" as const };
const invitation = (id: string, state: "current" | "expired" | "failed") => ({ id, email: `${id}@x.com`, state });
const home = (members: Parameters<typeof homeFor>[0]["members"], ...invitations: ReturnType<typeof invitation>[]) =>
  homeFor({ members, invitations }, "Distribuidora Caracas");

test("TEAM-36: an owner who is alone is asked to invite the team", () => {
  expect(home([maria])).toEqual({
    title: "Prepara tu negocio",
    items: [{ id: "invite", title: "Invita a tu equipo", text: "Cada persona entra con su propio correo." }],
  });
});

test("TEAM-36: an owner sees the failed invitations first and then the expired ones", () => {
  const sent = [invitation("ana", "expired"), invitation("luis", "current"), invitation("rosa", "failed")];

  expect(home([maria], ...sent)).toEqual({
    title: "Por atender (2)",
    items: [
      { id: "rosa", title: "No se pudo enviar una invitación", text: "rosa@x.com", tone: "error" },
      { id: "ana", title: "Caducó una invitación", text: "ana@x.com", tone: "warning" },
    ],
  });
});

test.each([
  ["with a team", [maria, luis], []],
  ["waiting for a current invitation", [maria], [invitation("luis", "current")]],
])("TEAM-36: an owner %s has nothing to attend to", (_, members, invitations) => {
  expect(home(members, ...invitations)).toEqual({ title: "Todo en orden", text: "No tienes nada por atender." });
});

test("TEAM-36: a seller sees the team", () => {
  expect(home([{ ...maria, you: false }, { ...luis, you: true }])).toEqual({
    title: "Qué puedes ver",
    items: [{ id: "team", title: "Tu equipo", text: "Con quién trabajas en Distribuidora Caracas." }],
  });
});
