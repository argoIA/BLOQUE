import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/supabase/server";
import { OnboardingScreen } from "../components/OnboardingScreen";
import { readProgress } from "../progress";
import { ProfileForm } from "./components/ProfileForm";
import { defaultColor } from "./defaultColor";

export const metadata: Metadata = { title: "Tu perfil · Bloque" };

export default async function ProfilePage() {
  const session = await readSession();
  if (!session) redirect("/login");

  const { profile, businesses, next } = await readProgress(session.token);
  if (businesses.length > 0) redirect(next);

  return (
    <OnboardingScreen
      title="Tu perfil"
      step={1}
      question="¿Cómo te llamas?"
      email={session.email}
      message="Este es el primer bloque de tu negocio."
    >
      <p className="mt-2 text-base/6 text-content-muted">Pon tu nombre y elige tu color de perfil.</p>
      <ProfileForm initial={profile ?? { firstName: "", lastName: "", profileColor: defaultColor(session.userId) }} />
    </OnboardingScreen>
  );
}
