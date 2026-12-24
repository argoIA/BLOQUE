import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/Icon";
import { readSession } from "@/lib/supabase/server";
import { OnboardingScreen } from "../components/OnboardingScreen";
import { readProgress } from "../progress";
import { BusinessForm } from "./components/BusinessForm";

export const metadata: Metadata = { title: "Tu negocio · Bloque" };

export default async function BusinessPage() {
  const session = await readSession();
  if (!session) redirect("/login");

  const { profile, businesses, next } = await readProgress(session.token);
  if (!profile || businesses.length > 0) redirect(next);

  return (
    <OnboardingScreen
      title="Tu negocio"
      step={2}
      question="¿Cómo se llama tu negocio?"
      email={session.email}
      message="Con este bloque, tu negocio está listo para empezar."
      back={
        <Link
          href="/onboarding/profile"
          className="-mt-2 mb-2 -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2 text-base/[22px] font-medium underline underline-offset-3 hover:bg-surface-muted hover:text-action-hover"
        >
          <Icon name="arrow-left" size={18} />
          Volver a tu perfil
        </Link>
      }
    >
      <BusinessForm userId={session.userId} newId={crypto.randomUUID()} />
    </OnboardingScreen>
  );
}
