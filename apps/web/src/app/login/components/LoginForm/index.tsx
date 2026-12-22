"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import { isEmail } from "@/lib/email";
import { sendCode } from "../../actions";
import type { SendResult } from "../../authErrors";

const example = "Debe verse así: nombre@empresa.com";

export function LoginForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<SendResult["status"] | null>(null);
  const [pending, startTransition] = useTransition();

  const valid = isEmail(email);
  const rejected = status === "invalid" || (touched && !valid);
  const loading = pending || status === "sent" || status === "wait";
  const failed = status === "failed";

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    if (!valid) {
      setTouched(true);
      event.currentTarget.querySelector("input")?.focus();
      return;
    }
    setStatus(null);
    startTransition(async () => {
      const result = await sendCode(email).catch((): SendResult => ({ status: "failed" }));
      setStatus(result.status);
      if ("secondsLeft" in result) router.push("/login/verify");
    });
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <TextField
        label="Correo"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        placeholder="nombre@empresa.com"
        required
        readOnly={loading}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setStatus(null);
        }}
        onBlur={() => setTouched(email.trim() !== "")}
        hint={example}
        success={valid ? "Correo con formato correcto" : undefined}
        error={rejected ? `Revisa tu correo. ${example}` : undefined}
      />
      {failed && (
        <InlineMessage tone="error" title="No pudimos enviar el código.">
          Revisa tu conexión e inténtalo otra vez.
        </InlineMessage>
      )}
      {status === "too-many" && (
        <InlineMessage tone="error" title="Se pidieron demasiados códigos.">
          Espera unos minutos e inténtalo otra vez.
        </InlineMessage>
      )}
      <Button type="submit" loading={loading}>
        {loading ? "Enviando código…" : failed ? "Reintentar" : "Enviar código"}
      </Button>
    </form>
  );
}
