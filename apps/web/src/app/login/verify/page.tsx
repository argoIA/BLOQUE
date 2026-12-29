import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasSession } from "@/lib/supabase/server";
import { VerifyForm } from "../components/VerifyForm";
import { secondsLeft } from "../countdown";
import { readPendingLogin } from "../pendingLogin";

export const metadata: Metadata = { title: "Revisa tu correo · Bloque" };

export default async function VerifyPage() {
  if (await hasSession()) redirect("/onboarding");
  const pending = await readPendingLogin();
  if (!pending) redirect("/login");

  return (
    <>
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">Revisa tu correo</h1>
      <p className="mt-2 text-base/6 text-content-muted">
        Te enviamos un código de 6 números a{" "}
        <strong className="font-semibold wrap-anywhere text-content">{pending.email}</strong>. Vence en 10 minutos.
      </p>
      <VerifyForm email={pending.email} initialSeconds={secondsLeft(pending.sentAt, new Date().getTime())} />
    </>
  );
}
