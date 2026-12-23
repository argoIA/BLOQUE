import { expect, test } from "vitest";
import { nextStep } from "./nextStep";

test("TEAM-04: without a name, the profile comes first", () => {
  expect(nextStep(null)).toBe("/onboarding/profile");
});

test("TEAM-04: with a name, the profile is not asked again", () => {
  expect(nextStep({ firstName: "María" })).toBe("/onboarding/business");
});
