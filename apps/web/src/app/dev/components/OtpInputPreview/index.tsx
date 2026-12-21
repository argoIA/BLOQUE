"use client";

import { useState } from "react";
import { OtpInput } from "@/components/OtpInput";
import { State } from "../State";

const hint = "6 números. Al escribir el último, entras solo.";
const noop = () => {};

function LiveOtp() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  function verify(value: string) {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (value !== "123456") setError("Ese código no es correcto. Revísalo y vuelve a escribirlo.");
    }, 1200);
  }

  return (
    <OtpInput
      label="Código"
      hint={hint}
      value={code}
      error={error}
      busy={busy}
      onChange={(value) => {
        setCode(value);
        setError(undefined);
      }}
      onComplete={verify}
    />
  );
}

export function OtpInputPreview() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <State name="en vivo · 123456 es correcto">
        <LiveOtp />
      </State>
      <State name="escribiendo">
        <OtpInput label="Código" value="12" onChange={noop} hint={hint} />
      </State>
      <State name="incorrecto">
        <OtpInput
          label="Código"
          value="123465"
          onChange={noop}
          error="Ese código no es correcto. Revísalo y vuelve a escribirlo."
        />
      </State>
      <State name="comprobando">
        <OtpInput label="Código" value="123456" onChange={noop} busy />
      </State>
      <State name="disabled">
        <OtpInput label="Código" value="" onChange={noop} disabled />
      </State>
    </div>
  );
}
