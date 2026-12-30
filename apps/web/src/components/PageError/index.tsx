"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { canReach } from "@/lib/serverTime";

export function PageError({ retry }: { retry: () => void }) {
  const [isReachable, setIsReachable] = useState<boolean | null>(null);
  const [isRetrying, startRetry] = useTransition();

  useEffect(() => {
    let isGone = false;
    canReach().then((found) => !isGone && setIsReachable(found));
    return () => {
      isGone = true;
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-112 flex-col gap-8">
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">
        {isReachable === false ? "Sin conexión" : "Algo falló"}
      </h1>
      <InlineMessage tone="error" title="No pudimos cargar esta página.">
        {isReachable === true && "Es un fallo de Bloque, no de tu conexión. Inténtalo otra vez."}
        {isReachable === false && "Revisa tu conexión e inténtalo otra vez."}
      </InlineMessage>
      <Button loading={isRetrying} onClick={() => startRetry(() => retry())}>
        Reintentar
      </Button>
    </div>
  );
}
