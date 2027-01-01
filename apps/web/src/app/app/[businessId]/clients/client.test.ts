import type { Client } from "@bloque/api/types";
import { expect, test } from "vitest";
import { checkClient, draftOf, emptyClient, hasChanged, parseClient, termText, toContent } from "./client";

const sellers = [
  { id: "maria", name: "María López", you: true },
  { id: "luis", name: "Luis Pérez", you: false },
];
const avila: Client = {
  id: "avila",
  name: "El Ávila",
  creditDays: 15,
  contactName: "Carmen",
  phone: null,
  sellerId: "luis",
  sellerName: "Luis Pérez",
  version: 1,
  owed: "0",
  overdue: "0",
  overdueCount: 0,
  lastOrder: null,
};
const draft = { ...emptyClient(sellers), name: " La Colina " };

test("CLI-02 and CLI-04: a new client pays in 15 days and is attended by who registers it", () => {
  expect(toContent(draft, sellers)).toEqual({
    name: "La Colina",
    creditDays: 15,
    contactName: null,
    phone: null,
    sellerId: "maria",
  });
});

test("CLI-04: a seller does not send who attends", () => {
  expect(toContent(draft, []).sellerId).toBeNull();
  expect(checkClient(draft, [], [])).toEqual({});
});

test.each(["", "0", "366", "1000"])("CLI-02: a term of '%s' days is not valid", (days) => {
  expect(checkClient({ ...draft, days }, sellers, [])).toHaveProperty("days");
  expect(checkClient({ ...draft, days, pays: "on-delivery" }, sellers, [])).toEqual({});
});

test("CLI-06: an equal name is noticed before sending it", () => {
  expect(checkClient({ ...draft, name: "el avila" }, sellers, [avila])).toHaveProperty("name");
  expect(checkClient(draft, sellers, [avila])).toEqual({});
});

test("CLI-04: who left the team does not attend", () => {
  expect(checkClient({ ...draft, sellerId: "pedro" }, sellers, [])).toHaveProperty("seller");
});

test("only a real change is saved", () => {
  expect(hasChanged(draftOf(avila), avila, sellers)).toBe(false);
  expect(hasChanged({ ...draftOf(avila), pays: "on-delivery" }, avila, sellers)).toBe(true);
});

test("CLI-08: a started draft comes back and a broken one does not", () => {
  expect(parseClient(JSON.stringify(draft))).toEqual(draft);
  expect(parseClient(JSON.stringify(emptyClient(sellers)))).toBeNull();
  expect(parseClient('{"name":"x"}')).toBeNull();
  expect(parseClient("{")).toBeNull();
});

test("CLI-02: the term is said in words", () => {
  expect([null, 1, 15].map(termText)).toEqual(["Al entregar", "A 1 día", "A 15 días"]);
});
