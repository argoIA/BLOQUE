export function nextStep(profile: object | null) {
  return profile ? "/onboarding/business" : "/onboarding/profile";
}
