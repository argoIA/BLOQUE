import { apiFor } from "@/lib/api";
import { nextStep } from "./nextStep";

export async function readProgress(token: string) {
  const api = apiFor(token);
  const [profileResponse, businessesResponse] = await Promise.all([api.me.profile.$get(), api.businesses.$get()]);
  if (!profileResponse.ok) throw new Error(`Reading the profile failed with ${profileResponse.status}`);
  if (!businessesResponse.ok) throw new Error(`Reading the businesses failed with ${businessesResponse.status}`);

  const { profile } = await profileResponse.json();
  const { businesses } = await businessesResponse.json();
  const business = businesses[0] ?? null;

  return { profile, business, next: nextStep(profile, business) };
}
