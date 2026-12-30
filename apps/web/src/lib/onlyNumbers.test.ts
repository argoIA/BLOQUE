import { expect, test } from "vitest";
import { numberIn } from "./onlyNumbers";

test.each([
  ["Bs 1.500,50", "1.500,50"],
  ["Bs. 1.500,50", "1.500,50"],
  ["$42,00", "42,00"],
  ["1 500,50", "1500,50"],
  ["1\u00a0500", "1500"],
  ["10 kg", "10"],
  ["10 sacos de 20 kg", "10"],
  ["Cuesta 10.", "10"],
  [" ,5 ", ",5"],
  ["42,00\n", "42,00"],
  ["ajo", ""],
  ["Bs.", ""],
  ["", ""],
])("reads the number in %j", (text, number) => {
  expect(numberIn(text)).toBe(number);
});
