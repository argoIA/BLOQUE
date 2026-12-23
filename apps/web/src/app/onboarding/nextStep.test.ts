import { expect, test } from "vitest";
import { nextStep } from "./nextStep";

const profile = { firstName: "María" };
const business = { name: "Distribuidora Caracas" };

test("TEAM-04: without a name, the profile comes first", () => {
  expect(nextStep(null, null)).toBe("/onboarding/profile");
});

test("TEAM-32: with a name and no business, the business comes next", () => {
  expect(nextStep(profile, null)).toBe("/onboarding/business");
});

test("TEAM-32: with a name and a business, the person enters the app", () => {
  expect(nextStep(profile, business)).toBe("/app");
});
