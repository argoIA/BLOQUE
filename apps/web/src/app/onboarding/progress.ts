import { apiFor } from "@/lib/api";
import { nextStep } from "./nextStep";

export async function readProgress(token: string) {
  const api = apiFor(token);
  const [profileResponse, businessesResponse, invitationsResponse] = await Promise.all([
    api.me.profile.$get(),
    api.businesses.$get(),
    api.invitations.$get(),
  ]);
  if (!profileResponse.ok) throw new Error(`Reading the profile failed with ${profileResponse.status}`);
  if (!businessesResponse.ok) throw new Error(`Reading the businesses failed with ${businessesResponse.status}`);
  if (!invitationsResponse.ok) throw new Error(`Reading the invitations failed with ${invitationsResponse.status}`);

  const { profile } = await profileResponse.json();
  const { businesses } = await businessesResponse.json();
  const { invitations } = await invitationsResponse.json();

  return { profile, businesses, next: nextStep(profile, businesses[0] ?? null, invitations[0] ?? null) };
}
