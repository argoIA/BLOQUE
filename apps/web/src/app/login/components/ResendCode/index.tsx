"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { countdownDigits } from "../../countdown";

type ResendCodeProps = { initialSeconds: number; loading: boolean; onResend: () => void };

function RollingDigit({ value, max }: { value: number; max: number }) {
  return (
    <span className="inline-block h-5 overflow-hidden">
      <span key={value} className="rolling-digit flex flex-col">
        <span>{value}</span>
        <span>{value === max ? 0 : value + 1}</span>
      </span>
    </span>
  );
}

export function ResendCode({ initialSeconds, loading, onResend }: ResendCodeProps) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const waiting = seconds > 0;
  const { minutes, tens, units } = countdownDigits(seconds);

  useEffect(() => {
    const end = Date.now() + initialSeconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [initialSeconds]);

  return (
    <div className="flex flex-col text-sm/5 text-content-muted">
      <p>¿No te llegó? Revisa en spam.</p>
      {waiting ? (
        <p className="flex min-h-11 items-center gap-1.5">
          <Icon name="status-pending" size={16} />
          <span>Puedes pedir otro en</span>
          <span className="sr-only">{seconds} segundos</span>
          <span aria-hidden className="inline-flex font-semibold text-content tabular-nums">
            <span>{minutes}:</span>
            <RollingDigit value={tens} max={5} />
            <RollingDigit value={units} max={9} />
          </span>
        </p>
      ) : (
        <Button variant="ghost" loading={loading} onClick={onResend}>
          {loading ? "Enviando código…" : "Enviar otro código"}
        </Button>
      )}
      <p aria-live="polite" className="sr-only">
        {waiting ? "" : "Ya puedes pedir otro código."}
      </p>
    </div>
  );
}
