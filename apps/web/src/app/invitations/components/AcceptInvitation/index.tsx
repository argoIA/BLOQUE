"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import type { StepResult } from "../../actions";

type AcceptInvitationProps = {
  action: () => Promise<StepResult>;
  loadingLabel: string;
  errorTitle: string;
};

export function AcceptInvitation({ action, loadingLabel, errorTitle }: AcceptInvitationProps) {
  const router = useRouter();
  const [error, setError] = useState<"failed" | "too-many" | null>(null);
  const [pending, startTransition] = useTransition();

  function accept() {
    setError(null);
    startTransition(async () => {
      const result = await action().catch((): StepResult => ({ error: "failed" }));
      if ("error" in result) return setError(result.error);
      startTransition(() => {
        router.push(result.path);
        router.refresh();
      });
    });
  }

  return (
    <div className="mt-8 flex flex-col gap-8">
      {error === "failed" && (
        <InlineMessage tone="error" title={errorTitle}>
          Revisa tu conexión e inténtalo otra vez.
        </InlineMessage>
      )}
      {error === "too-many" && (
        <InlineMessage tone="error" title="Se pidieron demasiados códigos.">
          Espera unos minutos e inténtalo otra vez.
        </InlineMessage>
      )}
      <Button loading={pending} onClick={accept}>
        {pending ? loadingLabel : error ? "Reintentar" : "Aceptar invitación"}
      </Button>
    </div>
  );
}
