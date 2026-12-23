import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/supabase/server";
import { SessionFooter } from "../components/SessionFooter";
import { readProfile } from "../profileData";

export const metadata: Metadata = { title: "Tu negocio · Bloque" };

export default async function BusinessPage() {
  const session = await readSession();
  if (!session) redirect("/login");

  const profile = await readProfile(session.token);
  if (!profile) redirect("/onboarding/profile");

  return (
    <main className="mx-auto flex max-w-112 flex-col gap-2 px-6 py-20">
      <p className="text-sm/5 text-content-muted">Paso 2 de 2</p>
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">Tu negocio</h1>
      <p className="text-base/6 text-content-muted">Hola, {profile.firstName}. Aquí irá el registro de tu negocio.</p>
      <Link href="/onboarding/profile" className="flex min-h-11 items-center self-start underline underline-offset-3">
        Cambiar tu perfil
      </Link>
      <SessionFooter email={session.email} />
    </main>
  );
}
