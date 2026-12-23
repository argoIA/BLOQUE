import { apiFor } from "@/lib/api";

export async function readProfile(token: string) {
  const response = await apiFor(token).me.profile.$get();
  if (!response.ok) throw new Error(`Reading the profile failed with ${response.status}`);
  return (await response.json()).profile;
}
