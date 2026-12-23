import { expect, test } from "vitest";
import { defaultColor } from "./defaultColor";

test("TEAM-30: the same person always starts with the same color", () => {
  expect(defaultColor("b81269f1")).toBe(defaultColor("b81269f1"));
});

test("TEAM-30: different people start with different colors", () => {
  const colors = Array.from({ length: 60 }, () => defaultColor(crypto.randomUUID()));
  expect(new Set(colors).size).toBeGreaterThan(3);
});
