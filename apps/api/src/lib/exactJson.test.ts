import { expect, test } from "vitest";
import { parseExact, trimDecimal } from "./exactJson.ts";

test("INV-05: numbers keep every digit as text", () => {
  expect(parseExact('{"unit_cost":123456789012.12345678,"lines":[{"price":42.10,"content":100}]}')).toEqual({
    unitCost: "123456789012.12345678",
    lines: [{ price: "42.1", content: "100" }],
  });
});

test.each([
  ["10.500000", "10.5"],
  ["10.000", "10"],
  ["100", "100"],
  ["0.00", "0"],
])("%s is written as %s", (text, expected) => {
  expect(trimDecimal(text)).toBe(expected);
});
