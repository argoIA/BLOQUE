import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";

export const metadata: Metadata = { title: "No encontramos esta página · Bloque" };

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-112 flex-col gap-4 px-6 py-20">
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">
        No encontramos esta página
      </h1>
      <p className="text-base/6 text-content-muted">Puede que el enlace esté incompleto o que no tengas acceso.</p>
      <ButtonLink href="/onboarding" className="mt-4">
        Ir a Bloque
      </ButtonLink>
    </main>
  );
}
