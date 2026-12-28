import { expect, test } from "vitest";
import { suggestEmail } from "./emailTypos";
import { readEmails } from "./readEmails";
import type { NewInvitation } from "./team";

const team = {
  members: [{ email: "luis@distcaracas.com" }],
  invitations: [
    { email: "carlos@distcaracas.com", role: "seller" as const, state: "current" as const },
    { email: "daniela@distcaracas.com", role: "owner" as const, state: "expired" as const },
  ],
};
const jose: NewInvitation = { id: "1", email: "jose@gmail.com", role: "owner" };
const read = (text: string, items: NewInvitation[] = []) => readEmails(text, items, team, () => "new");
const emailsOf = (text: string) => read(text).items.map(({ email }) => email);

test.each([
  ["one email", " Ana@Gmail.com ", ["ana@gmail.com"]],
  ["several, however they are separated", "a@x.com, b@x.com;c@x.com\nd@x.com", ["a@x.com", "b@x.com", "c@x.com", "d@x.com"]],
  ["names copied from a mail app", "Ana Rojas <ana@x.com>, Luis <l@x.com>", ["ana@x.com", "l@x.com"]],
  ["the same one twice", "ana@x.com ANA@x.com", ["ana@x.com"]],
])("TEAM-37: reads %s", (_, text, emails) => {
  expect(emailsOf(text)).toEqual(emails);
});

test("TEAM-37: a new person starts as a seller and the list keeps its order", () => {
  expect(read("ana@x.com", [jose]).items).toEqual([jose, { id: "new", email: "ana@x.com", role: "seller" }]);
});

test("TEAM-37: a wrong email stays in the field and the good ones are added", () => {
  const reading = read("elena@ ana@x.com josé@x.com");

  expect(reading.items).toHaveLength(1);
  expect(reading.draft).toBe("elena@, josé@x.com");
  expect(reading.problem).toBe("Revisa «elena@, josé@x.com». Debe verse así: nombre@correo.com");
});

test("TEAM-13 and TEAM-14: members and current invitations are skipped, and it is said", () => {
  const reading = read("luis@distcaracas.com carlos@distcaracas.com jose@gmail.com", [jose]);

  expect(reading.items).toEqual([jose]);
  expect(reading.skipped).toBe(
    "luis@distcaracas.com ya es parte del equipo. No le enviaremos nada. carlos@distcaracas.com ya tiene una invitación vigente. No le enviaremos otra. jose@gmail.com ya está en la lista.",
  );
});

test("TEAM-15: an expired invitation can be sent again and keeps its role", () => {
  expect(read("daniela@distcaracas.com").items[0]?.role).toBe("owner");
});

test("TEAM-37: at most 100 people at a time", () => {
  const reading = read(Array.from({ length: 102 }, (_, index) => `p${index}@x.com`).join(" "));

  expect(reading.items).toHaveLength(100);
  expect(reading.draft).toBe("p100@x.com, p101@x.com");
  expect(reading.problem).toContain("hasta 100 personas");
});

test("TEAM-37: a mistyped domain gets a suggestion", () => {
  expect(suggestEmail("jose@gmial.com")).toBe("jose@gmail.com");
  expect(suggestEmail("jose@gmail.com")).toBeNull();
});
