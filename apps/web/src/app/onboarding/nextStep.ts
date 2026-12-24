type Identified = { id: string };

export function nextStep(profile: object | null, business: Identified | null, invitation: Identified | null) {
  if (!profile) return "/onboarding/profile";
  if (business) return `/app/${business.id}`;
  return invitation ? `/invitations/${invitation.id}` : "/onboarding/business";
}
