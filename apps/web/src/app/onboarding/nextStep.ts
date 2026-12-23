export function nextStep(profile: object | null, business: object | null) {
  if (!profile) return "/onboarding/profile";
  return business ? "/app" : "/onboarding/business";
}
