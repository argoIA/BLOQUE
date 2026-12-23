import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/supabase/server";
import { OnboardingArt } from "../components/OnboardingArt";
import { SessionFooter } from "../components/SessionFooter";
import { readProfile } from "../profileData";
import { ProfileForm } from "./components/ProfileForm";
import { defaultColor } from "./defaultColor";

export const metadata: Metadata = { title: "Tu perfil · Bloque" };

export default async function ProfilePage() {
  const session = await readSession();
  if (!session) redirect("/login");

  const profile = await readProfile(session.token);
  const initial = profile ?? { firstName: "", lastName: "", profileColor: defaultColor(session.userId) };

  return (
    <div className="relative flex min-h-dvh flex-col lg:flex-row">
      <Image
        src="/brand/logo.svg"
        alt="Bloque"
        width={126}
        height={24}
        loading="eager"
        className="absolute top-10 left-6 z-10 h-5 w-auto lg:left-12 lg:h-6"
      />
      <main className="flex justify-center px-6 pt-7 pb-6 lg:flex-[420] lg:items-center lg:px-12 lg:pt-24 lg:pb-10">
        <div className="w-full max-w-100">
          <h1 className="absolute top-32 left-6 font-display text-4xl/[2.625rem] font-semibold tracking-[-0.012em] [font-stretch:106%] lg:static lg:mb-6">
            Tu perfil
          </h1>
          <p className="mb-1 text-sm/5 text-content-muted">Paso 1 de 2</p>
          <h2 className="font-display text-[1.375rem]/7 font-semibold tracking-[-0.012em] [font-stretch:106%]">
            ¿Cómo te llamas?
          </h2>
          <p className="mt-2 text-base/6 text-content-muted">Pon tu nombre y elige tu color de perfil.</p>
          <ProfileForm initial={initial} />
          <SessionFooter email={session.email} />
        </div>
      </main>
      <OnboardingArt />
    </div>
  );
}
