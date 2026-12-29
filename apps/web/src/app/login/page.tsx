import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasSession } from "@/lib/supabase/server";
import { LoginForm } from "./components/LoginForm";
import { readPendingLogin } from "./pendingLogin";

export const metadata: Metadata = { title: "Entra a Bloque" };

export default async function LoginPage() {
  if (await hasSession()) redirect("/onboarding");
  const pending = await readPendingLogin();

  return (
    <>
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">
        Entra o crea tu cuenta
      </h1>
      <p className="mt-2 mb-8 lg:mb-10 text-base/6 text-content-muted">
        Escribe tu correo y te enviamos un código. Sin contraseñas.
      </p>
      <LoginForm initialEmail={pending?.email ?? ""} />
    </>
  );
}
