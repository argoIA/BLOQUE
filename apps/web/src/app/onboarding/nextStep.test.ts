import { expect, test } from "vitest";
import { nextStep } from "./nextStep";

const profile = { firstName: "María" };
const business = { id: "caracas-id" };
const invitation = { id: "invitation-id" };

test("TEAM-04: without a name, the profile comes first", () => {
  expect(nextStep(null, null, null)).toBe("/onboarding/profile");
  expect(nextStep(null, null, invitation)).toBe("/onboarding/profile");
});

test("TEAM-32: with a name, no business and no invitation, the business comes next", () => {
  expect(nextStep(profile, null, null)).toBe("/onboarding/business");
});

test("TEAM-32: with a name, no business and an invitation, the invitation comes next", () => {
  expect(nextStep(profile, null, invitation)).toBe("/invitations/invitation-id");
});

test("TEAM-32 and TEAM-35: with a business, the person enters it at its own address", () => {
  expect(nextStep(profile, business, null)).toBe("/app/caracas-id");
  expect(nextStep(profile, business, invitation)).toBe("/app/caracas-id");
});
