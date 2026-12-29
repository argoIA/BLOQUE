import { expect, test } from "vitest";
import { normalizeEmail } from "./email";
import { suggestEmail } from "./emailTypos";

test.each([
  ["jose@gmial.com", "jose@gmail.com"],
  ["ana.rojas@hotmail.con", "ana.rojas@hotmail.com"],
  ["luis@outlok.com", "luis@outlook.com"],
])("TEAM-01 and TEAM-37: %s gets the suggestion %s", (email, suggestion) => {
  expect(suggestEmail(email)).toBe(suggestion);
});

test.each(["jose@gmail.com", "luis@distcaracas.com", "luis", ""])("TEAM-01 and TEAM-37: '%s' gets none", (email) => {
  expect(suggestEmail(email)).toBeNull();
});

test("TEAM-01: capital letters and outer spaces do not hide the typo", () => {
  expect(suggestEmail(normalizeEmail(" Jose@GMIAL.com "))).toBe("jose@gmail.com");
});
