import { describe, expect, it } from "vitest";
import { isEmail, normalizeEmail } from "./email";

describe("isEmail", () => {
  it.each(["luis@distcaracas.com", " Luis@DistCaracas.com ", "ventas+1@empresa.com.ve"])("accepts %s", (value) => {
    expect(isEmail(value)).toBe(true);
  });

  it.each(["", "luis", "luis@distcaracas", "luis@.c", "luis perez@empresa.com"])("rejects '%s'", (value) => {
    expect(isEmail(value)).toBe(false);
  });
});

describe("normalizeEmail", () => {
  it("removes outer spaces and capital letters", () => {
    expect(normalizeEmail(" Luis@DistCaracas.com ")).toBe("luis@distcaracas.com");
  });
});
