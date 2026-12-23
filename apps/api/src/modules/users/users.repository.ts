import type { Session } from "../../lib/session.ts";
import { supabaseFor } from "../../lib/supabase.ts";
import { profileSchema, type Profile } from "./profile.ts";

export async function findProfile({ userId, token }: Session): Promise<Profile | null> {
  const { data } = await supabaseFor(token)
    .from("users")
    .select("firstName:first_name, lastName:last_name, profileColor:profile_color")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();

  return profileSchema.safeParse(data).data ?? null;
}

export async function saveProfile({ userId, token }: Session, profile: Profile) {
  await supabaseFor(token)
    .from("users")
    .upsert({
      id: userId,
      first_name: profile.firstName,
      last_name: profile.lastName,
      profile_color: profile.profileColor,
    })
    .throwOnError();
}
