import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/app/login/components/SignOutButton";
import { SessionFooter } from "@/app/onboarding/components/SessionFooter";
import { readProgress } from "@/app/onboarding/progress";
import { ButtonLink } from "@/components/ButtonLink";
import { shortName } from "@/lib/shortName";
import { readSession } from "@/lib/supabase/server";
import { acceptInvitation, requestCode, switchAccount } from "../actions";
import { AcceptInvitation } from "../components/AcceptInvitation";
import { InvitationScreen } from "../components/InvitationScreen";
import { isFor, joinBusiness, readInvitation, roleNames } from "../invitation";

export const metadata: Metadata = { title: "Tu invitación · Bloque" };

const text = "mt-4 text-lg/[26px] wrap-anywhere";
const link =
  "-ml-2 inline-flex min-h-11 items-center rounded-sm px-2 text-base/[22px] font-medium underline underline-offset-3 hover:bg-surface-muted hover:text-action-hover";

export default async function InvitationPage({ params }: PageProps<"/invitations/[id]">) {
  const { id } = await params;
  const [session, invitation] = await Promise.all([readSession(), readInvitation(id)]);

  if (!invitation) return <NotValid email={session?.email} />;

  const { businessName, invitedByName, email, role, status } = invitation;

  if (!session) {
    if (status === "accepted") redirect("/login");
    return (
      <InvitationScreen
        question={
          invitedByName
            ? `${invitedByName} te invita a ${businessName} como ${roleNames[role]}`
            : `${businessName} te invita como ${roleNames[role]}`
        }
      >
        <p className="mt-4 text-sm/5 text-content-muted">Tu correo</p>
        <p className="mt-0.5 text-lg/[26px] font-semibold wrap-anywhere">{email}</p>
        <p className="mt-2 text-base/6 text-content-muted">
          Te enviaremos un código a este correo para comprobar que eres tú.
        </p>
        <AcceptInvitation
          action={requestCode.bind(null, id)}
          loadingLabel="Enviando código…"
          errorTitle="No pudimos enviarte el código."
        />
      </InvitationScreen>
    );
  }

  if (!isFor(invitation, session.email)) {
    return (
      <InvitationScreen question="Hay otra cuenta abierta" available={false}>
        <p className={`mb-8 ${text}`}>
          En este dispositivo está abierta la cuenta de <strong className="font-semibold">{session.email}</strong>, y
          esta invitación es para <strong className="font-semibold">{email}</strong>.
        </p>
        <SignOutButton userId={session.userId} action={switchAccount.bind(null, id)} variant="primary">
          Cambiar de cuenta
        </SignOutButton>
        <ButtonLink href="/onboarding" variant="secondary" className="mt-4">
          Seguir como {session.email}
        </ButtonLink>
      </InvitationScreen>
    );
  }

  if (status === "accepted") {
    const businessId = await joinBusiness(session.token, id);
    if (businessId) redirect(`/app/${businessId}`);
    return <NotValid email={session.email} />;
  }

  const { profile, businesses } = await readProgress(session.token);
  if (!profile) redirect(`/invitations/${id}/profile`);

  return (
    <InvitationScreen question={`Hola, ${shortName(profile.firstName, profile.lastName)}`}>
      <p className={text}>
        <strong className="font-semibold">{invitedByName ?? businessName}</strong> te invita{" "}
        {invitedByName && (
          <>
            a <strong className="font-semibold">{businessName}</strong>{" "}
          </>
        )}
        como{" "}
        <strong className="font-semibold">{roleNames[role]}</strong>.
      </p>
      <AcceptInvitation
        action={acceptInvitation.bind(null, id)}
        loadingLabel="Aceptando…"
        errorTitle="No pudimos aceptar la invitación."
      />
      {businesses.length === 0 && (
        <Link href="/onboarding/business" className={`mt-4 ${link}`}>
          ¿Vienes a registrar tu propio negocio?
        </Link>
      )}
      <SessionFooter email={session.email} />
    </InvitationScreen>
  );
}

function NotValid({ email }: { email?: string }) {
  return (
    <InvitationScreen question="Esta invitación ya no es válida" available={false}>
      <p className={text}>
        Venció o la cancelaron. Habla con la persona que te invitó para que te envíe una nueva.
      </p>
      <ButtonLink href="/login" className="mt-8">
        Ir a Bloque
      </ButtonLink>
      {email && <SessionFooter email={email} />}
    </InvitationScreen>
  );
}
