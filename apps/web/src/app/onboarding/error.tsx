"use client";

import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";

export default function OnboardingError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex max-w-112 flex-col gap-6 px-6 py-20">
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">Algo falló</h1>
      <InlineMessage tone="error" title="No pudimos cargar tu perfil.">
        Revisa tu conexión e inténtalo otra vez.
      </InlineMessage>
      <Button onClick={() => retry()}>Reintentar</Button>
    </main>
  );
}
