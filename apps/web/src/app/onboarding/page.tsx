import { redirect } from "next/navigation";
import { readSession } from "@/lib/supabase/server";
import { readProgress } from "./progress";

export default async function OnboardingPage() {
  const session = await readSession();
  if (!session) redirect("/login");
  redirect((await readProgress(session.token)).next);
}
