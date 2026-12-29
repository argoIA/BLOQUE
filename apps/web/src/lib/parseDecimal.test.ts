import { expect, test } from "vitest";
import { parseDecimal } from "./parseDecimal";

test.each([
  ["1.500", "1500"],
  ["1500", "1500"],
  ["1.500,50", "1500.5"],
  ["1.234.567", "1234567"],
  ["1.234.567,89", "1234567.89"],
  ["12,5", "12.5"],
  ["12.5", "12.5"],
  ["1.50", "1.5"],
  ["0,125", "0.125"],
  ["0.125", "0.125"],
  ["1,500", "1.5"],
  [",5", "0.5"],
  ["5,", "5"],
  ["007", "7"],
  ["0", "0"],
  ["0,00", "0"],
  ["1 500", "1500"],
  [" 24,00 ", "24"],
])("%s is read as %s", (text, value) => {
  expect(parseDecimal(text)).toBe(value);
});

test.each(["", " ", ",", ".", "diez", "-5", "+5", "1e3", "$5", "1,5,0", "1,500.25", "1.50,5", "1.5.0", "1..5", "0x10", "Infinity"])(
  "%j is not a number",
  (text) => {
    expect(parseDecimal(text)).toBeUndefined();
  },
);

test("every digit is kept, even those a floating point number would lose", () => {
  expect(parseDecimal("999.999.999.999,123456")).toBe("999999999999.123456");
  expect(parseDecimal("0,1")).toBe("0.1");
});

test("more decimals than allowed are refused, but zeros at the end are not", () => {
  expect(parseDecimal("9,999", 2)).toBeUndefined();
  expect(parseDecimal("9,990", 2)).toBe("9.99");
  expect(parseDecimal("950,04840000", 8)).toBe("950.0484");
});

test("a number longer than what is saved is refused", () => {
  expect(parseDecimal("1000000000000")).toBeUndefined();
});
