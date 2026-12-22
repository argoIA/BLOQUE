import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/app/login/actions";
import { Button } from "@/components/Button";
import { hasSession } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tu nombre · Bloque" };

export default async function ProfilePage() {
  if (!(await hasSession())) redirect("/login");

  return (
    <main className="mx-auto flex max-w-112 flex-col gap-2 px-6 py-20">
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">Entraste</h1>
      <p className="text-base/6 text-content-muted">Aquí irá el paso 1 del registro: tu nombre y apellido.</p>
      <form action={signOut}>
        <Button variant="ghost" type="submit">
          Cerrar sesión
        </Button>
      </form>
    </main>
  );
}
