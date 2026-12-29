"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type SubmitEvent } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import { isEmail, normalizeEmail } from "@/lib/email";
import { suggestEmail } from "@/lib/emailTypos";
import { sendCode } from "../../actions";
import type { SendResult } from "../../authErrors";
import { EmailSuggestion } from "../EmailSuggestion";

export function LoginForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState(initialEmail);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<SendResult["status"] | null>(null);
  const [pending, startTransition] = useTransition();

  const valid = isEmail(email);
  const empty = email.trim() === "";
  const suggestion = valid ? suggestEmail(normalizeEmail(email)) : null;
  const problem = empty ? "Escribe tu correo." : "Revisa tu correo. Debe verse así: nombre@gmail.com";
  const rejected = status === "invalid" || (touched && !valid);
  const loading = pending || status === "sent" || status === "wait";
  const failed = status === "failed";

  const focusEmail = () => form.current?.querySelector("input")?.focus();

  function change(next: string) {
    setEmail(next);
    setStatus(null);
    if (empty) setTouched(false);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    if (!valid) {
      setTouched(true);
      focusEmail();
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
    <form ref={form} method="post" noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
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
          placeholder="nombre@gmail.com"
          required
          readOnly={loading}
          value={email}
          onChange={(event) => change(event.target.value)}
          onBlur={() => {
            if (!empty) setTouched(true);
          }}
          error={rejected ? problem : undefined}
        />
        <EmailSuggestion
          suggestion={suggestion}
          disabled={loading}
          onCorrect={(corrected) => {
            change(corrected);
            focusEmail();
          }}
        />
      </div>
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
