import { expect, test } from "vitest";
import { initialsOf } from "./initials";

test.each([
  ["María", "López", "ML"],
  ["  luis ", " pérez", "LP"],
  ["ángel", "ñáñez", "ÁÑ"],
  ["María", "", "M"],
  ["", "López", "L"],
  ["  ", "", ""],
])("TEAM-30: initials of %j %j are %j", (firstName, lastName, initials) => {
  expect(initialsOf(firstName, lastName)).toBe(initials);
});
