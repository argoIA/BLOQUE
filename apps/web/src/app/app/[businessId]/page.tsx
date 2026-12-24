import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { SignOutButton } from "@/app/login/components/SignOutButton";
import { Avatar } from "@/components/Avatar";
import { initialsOf } from "@/components/Avatar/initials";
import { readSession } from "@/lib/supabase/server";
import { readProgress } from "../../onboarding/progress";

export const metadata: Metadata = { title: "Inicio · Bloque" };

export default async function BusinessPage({ params }: PageProps<"/app/[businessId]">) {
  const session = await readSession();
  if (!session) redirect("/login");

  const { businessId } = await params;
  const { profile, businesses, next } = await readProgress(session.token);
  if (!profile) redirect(next);

  const business = businesses.find(({ id }) => id === businessId);
  if (!business) notFound();

  const { firstName, lastName, profileColor } = profile;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line px-6 py-5 lg:px-12 lg:py-6">
        <Image
          src="/brand/logo.svg"
          alt="Bloque"
          width={126}
          height={24}
          loading="eager"
          className="h-5 w-auto lg:h-6"
        />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <Avatar initials={initialsOf(firstName, lastName)} color={profileColor} size="lg" />
        <h1 className="mt-5 max-w-100 font-display text-3xl/9 font-semibold tracking-[-0.012em] wrap-anywhere [font-stretch:106%] lg:text-4xl/[2.625rem]">
          {firstName} {lastName}
        </h1>
        <p className="mt-2 mb-6 max-w-100 text-lg/[26px] wrap-anywhere text-content-muted">{business.name}</p>
        <div className="pl-2">
          <SignOutButton />
        </div>
      </main>
    </div>
  );
}
