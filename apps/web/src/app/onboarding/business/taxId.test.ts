import { expect, test } from "vitest";
import { formatTaxId, isTaxId, lastNumberMatches, taxIdProblem } from "./taxId";

test.each(["J-00006372-9", "j000063729", "J-000063729"])("TEAM-06: %s is accepted and shown the same way", (value) => {
  expect(isTaxId(value)).toBe(true);
  expect(formatTaxId(value)).toBe("J-00006372-9");
});

test.each([
  ["X123", "Empieza con una letra: V, E, J, P, G o C."],
  ["J-12a", "Después de la letra van solo números."],
  ["J-1234567", "Faltan números: lleva 9 y escribiste 7."],
  ["J-1234567890", "Sobran números: lleva 9 y escribiste 10."],
])("TEAM-06: %s explains what is wrong", (value, problem) => {
  expect(taxIdProblem(value)).toBe(problem);
  expect(formatTaxId(value)).toBe(value);
});

test("TEAM-25: an empty RIF is not a mistake", () => {
  expect(taxIdProblem("  ")).toBeNull();
  expect(isTaxId("")).toBe(false);
});

test("TEAM-26: tells whether the last number matches the others", () => {
  expect(lastNumberMatches("J-00006372-9")).toBe(true);
  expect(lastNumberMatches("J-12345678-4")).toBe(true);
  expect(lastNumberMatches("J-00006372-1")).toBe(false);
});
