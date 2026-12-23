"use server";

import type { ProfileColor } from "@/components/Avatar/profileColors";
import { apiFor } from "@/lib/api";
import { readSession } from "@/lib/supabase/server";

export type ProfileInput = { firstName: string; lastName: string; profileColor: ProfileColor };
export type SaveResult = "saved" | "signed-out" | "failed";

export async function saveProfile(profile: ProfileInput): Promise<SaveResult> {
  const session = await readSession({ readOnly: false });
  if (!session) return "signed-out";

  try {
    const response = await apiFor(session.token).me.profile.$put({ json: profile });
    if (response.ok) return "saved";
    console.error(`Saving the profile failed with ${response.status}`);
  } catch (error) {
    console.error(error);
  }
  return "failed";
}
