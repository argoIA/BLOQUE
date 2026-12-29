"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type SubmitEvent } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { OtpInput } from "@/components/OtpInput";
import { sendCode, verifyCode } from "../../actions";
import type { SendResult, VerifyResult } from "../../authErrors";
import { ResendCode } from "../ResendCode";
import { notices, type Notice } from "./notices";

const codeLength = 6;

type VerifyFormProps = {
  email: string;
  initialSeconds: number;
  back?: { href: string; label: string };
  afterVerify?: () => Promise<string>;
};

const changeEmail = { href: "/login", label: "Cambiar correo" };

export function VerifyForm({ email, initialSeconds, back = changeEmail, afterVerify }: VerifyFormProps) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [verified, setVerified] = useState(false);
  const [timer, setTimer] = useState({ id: 0, seconds: initialSeconds });
  const [verifying, startVerifying] = useTransition();
  const [resending, startResending] = useTransition();
  const checking = verifying || verified;

  const focusCode = () => form.current?.querySelector("input")?.focus();
  useEffect(focusCode, []);

  function verify(value: string) {
    if (checking || resending) return;
    setError(undefined);
    setNotice(null);
    startVerifying(async () => {
      const result = await verifyCode(value).catch((): VerifyResult => "failed");
      if (result === "verified") {
        setVerified(true);
        router.replace(afterVerify ? await afterVerify().catch(() => back.href) : "/onboarding");
      } else if (result === "missing-email") {
        router.replace(back.href);
      } else if (result === "rejected") {
        setError("Ese código no es correcto o ya venció. Revísalo o pide uno nuevo.");
        focusCode();
      } else {
        setNotice(result === "too-many" ? "too-many-attempts" : "verify-failed");
      }
    });
  }

  function resend() {
    if (checking || resending) return;
    setError(undefined);
    setNotice(null);
    startResending(async () => {
      const result = await sendCode(email).catch((): SendResult => ({ status: "failed" }));
      if (!("secondsLeft" in result)) {
        setNotice(result.status === "too-many" ? "too-many-codes" : "send-failed");
        return;
      }
      setCode("");
      setNotice(result.status === "sent" ? "sent" : null);
      setTimer(({ id }) => ({ id: id + 1, seconds: result.secondsLeft }));
      focusCode();
    });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length === codeLength) return verify(code);
    setError(code ? `Faltan números: el código tiene ${codeLength}.` : "Escribe el código que te enviamos.");
    focusCode();
  }

  return (
    <form ref={form} method="post" noValidate onSubmit={handleSubmit} className="flex flex-col">
      <Button variant="ghost" icon="arrow-left" className="mt-0.5 mb-5" onClick={() => router.push(back.href)}>
        {back.label}
      </Button>
      <OtpInput
        label="Código"
        hint="6 números. Al escribir el último, entras solo."
        value={code}
        busy={checking}
        error={error}
        onChange={(value) => {
          setCode(value);
          setError(undefined);
        }}
        onComplete={verify}
      />
      <div className="mt-4 flex flex-col gap-4">
        {notice && (
          <InlineMessage tone={notices[notice].tone} title={notices[notice].title}>
            {notices[notice].text}
          </InlineMessage>
        )}
        <ResendCode key={timer.id} initialSeconds={timer.seconds} loading={resending} onResend={resend} />
        <Button type="submit" loading={checking}>
          {checking ? "Comprobando…" : "Entrar"}
        </Button>
      </div>
    </form>
  );
}
