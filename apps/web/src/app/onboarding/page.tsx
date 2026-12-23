import { redirect } from "next/navigation";
import { readSession } from "@/lib/supabase/server";
import { nextStep } from "./nextStep";
import { readProfile } from "./profileData";

export default async function OnboardingPage() {
  const session = await readSession();
  if (!session) redirect("/login");
  redirect(nextStep(await readProfile(session.token)));
}
