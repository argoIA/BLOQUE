import { expect, test } from "vitest";
import { firstNameOf, shortName } from "./shortName";

test.each([
  ["Luis", "Pérez", "Luis Pérez"],
  ["María José", "López García", "María López"],
  ["  Ana  María ", " Gil  Rojas ", "Ana Gil"],
  ["José", "De la Cruz Mora", "José De la Cruz"],
  ["Rosa", "Del Valle", "Rosa Del Valle"],
  ["Carlos", "Pérez de León", "Carlos Pérez"],
  ["Ana", "San", "Ana San"],
])("%j %j is shortened to %j", (firstName, lastName, name) => {
  expect(shortName(firstName, lastName)).toBe(name);
});

test.each([
  ["María José", "María"],
  ["  Luis ", "Luis"],
])("TEAM-36: %j is greeted as %j", (firstName, name) => {
  expect(firstNameOf(firstName)).toBe(name);
});
