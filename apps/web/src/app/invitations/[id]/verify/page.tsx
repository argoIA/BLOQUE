import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VerifyForm } from "@/app/login/components/VerifyForm";
import { secondsLeft } from "@/app/login/countdown";
import { readPendingLogin } from "@/app/login/pendingLogin";
import { hasSession } from "@/lib/supabase/server";
import { enterBusiness } from "../../actions";
import { isFor, readInvitation } from "../../invitation";

export const metadata: Metadata = { title: "Revisa tu correo · Bloque" };

export default async function InvitationVerifyPage({ params }: PageProps<"/invitations/[id]/verify">) {
  const { id } = await params;
  const path = `/invitations/${id}`;
  const [signedIn, pending, invitation] = await Promise.all([hasSession(), readPendingLogin(), readInvitation(id)]);
  if (signedIn || !pending || !invitation || !isFor(invitation, pending.email)) redirect(path);

  return (
    <>
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">Revisa tu correo</h1>
      <p className="mt-2 text-base/6 text-content-muted">
        Te enviamos un código de 6 números a{" "}
        <strong className="font-semibold wrap-anywhere text-content">{pending.email}</strong>. Vence en 10 minutos.
      </p>
      <VerifyForm
        email={pending.email}
        initialSeconds={secondsLeft(pending.sentAt, new Date().getTime())}
        back={{ href: path, label: "Volver a la invitación" }}
        afterVerify={enterBusiness.bind(null, id)}
      />
    </>
  );
}
