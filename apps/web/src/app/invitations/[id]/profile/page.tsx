import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SplitScreen } from "@/components/SplitScreen";
import { SessionFooter } from "@/app/onboarding/components/SessionFooter";
import { ProfileForm } from "@/app/onboarding/profile/components/ProfileForm";
import { defaultColor } from "@/app/onboarding/profile/defaultColor";
import { readProgress } from "@/app/onboarding/progress";
import { readSession } from "@/lib/supabase/server";
import { enterBusiness } from "../../actions";
import { isFor, readInvitation, roleNames } from "../../invitation";

export const metadata: Metadata = { title: "Tu nombre · Bloque" };

export default async function InvitationProfilePage({ params }: PageProps<"/invitations/[id]/profile">) {
  const { id } = await params;
  const [session, invitation] = await Promise.all([readSession(), readInvitation(id)]);
  if (!session || invitation?.status !== "pending" || !isFor(invitation, session.email)) redirect(`/invitations/${id}`);

  const { profile } = await readProgress(session.token);
  if (profile) redirect(`/invitations/${id}`);

  const { businessName, role } = invitation;

  return (
    <SplitScreen
      heading={
        <p className="text-[15px]/[22px] text-content-muted lg:hidden">
          <strong className="line-clamp-2 text-lg/[26px] font-semibold wrap-anywhere text-content">{businessName}</strong>
          te invita como {roleNames[role]}
        </p>
      }
      art="/brand/invitation.svg"
      artClassName="h-36.5 lg:h-117.5"
      message={`${businessName} te invita como ${roleNames[role]}.`}
    >
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%]">¿Cómo te llamas?</h1>
      <p className="mt-2 text-base/6 text-content-muted">Pon tu nombre y elige tu color de perfil.</p>
      <ProfileForm
        initial={{ firstName: "", lastName: "", profileColor: defaultColor(session.userId) }}
        submitLabel="Entrar"
        afterSave={enterBusiness.bind(null, id)}
      />
      <SessionFooter email={session.email} />
    </SplitScreen>
  );
}
