import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { readSession } from "@/lib/supabase/server";
import { readProgress } from "../../onboarding/progress";

export const readMembership = cache(async (businessId: string) => {
  const session = await readSession();
  if (!session) redirect("/login");

  const { profile, businesses, next } = await readProgress(session.token);
  if (!profile) redirect(next);

  const business = businesses.find(({ id }) => id === businessId);
  if (!business) notFound();

  return { userId: session.userId, email: session.email, profile, business };
});
