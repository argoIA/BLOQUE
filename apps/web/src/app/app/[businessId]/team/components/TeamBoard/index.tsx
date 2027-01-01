"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { bonesIf, useIsLoading } from "@/components/Loading/useBones";
import { PageTitle } from "../../../components/PageTitle";
import type { MemberAction } from "../../memberActions";
import { cancelledNotice, outdatedNotice, sentNotice } from "../../notices";
import type { NewInvitation, Notice, SentInvitation, TeamMember } from "../../team";
import { CancelDialog } from "../CancelDialog";
import { ChangeDialog } from "../ChangeDialog";
import { ConfirmDialog } from "../ConfirmDialog";
import { InviteDialog } from "../InviteDialog";
import { LeftDialog } from "../LeftDialog";
import { ManageDialog } from "../ManageDialog";
import { MemberTable } from "../MemberTable";
import { PendingTable } from "../PendingTable";
import { TeamNotice } from "../TeamNotice";

type TeamBoardProps = {
  business: { id: string; name: string };
  members: TeamMember[];
  invitations: SentInvitation[];
};

type View =
  | { name: "invite"; returning: boolean }
  | { name: "confirm" }
  | { name: "resend"; invitation: NewInvitation }
  | { name: "cancel"; invitation: SentInvitation }
  | { name: "manage"; member: TeamMember }
  | { name: "change"; member: TeamMember; action: MemberAction }
  | { name: "left" };

export function TeamBoard({ business, members, invitations }: TeamBoardProps) {
  const isLoading = useIsLoading();
  const router = useRouter();
  const [view, setView] = useState<View | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [items, setItems] = useState<NewInvitation[]>([]);

  const owner = members.some(({ you, role }) => you && role === "owner");
  const owners = members.filter(({ role }) => role === "owner").length;

  function open(next: View) {
    setNotice(null);
    setView(next);
  }

  function finish(next: Notice) {
    setView(null);
    setNotice(next);
  }

  const shared = {
    businessId: business.id,
    businessName: business.name,
    onClose: () => setView(null),
    onOutdated: () => finish(outdatedNotice),
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-6">
        <PageTitle>Equipo</PageTitle>
        {owner && (
          <Button
            icon="plus"
            inert={isLoading}
            onClick={() => open({ name: "invite", returning: false })}
            className="lg:w-auto lg:px-7"
          >
            Invitar miembros
          </Button>
        )}
      </div>
      {notice && <TeamNotice notice={notice} />}
      <Section title="Miembros" count={members.length} className="mt-8 lg:mt-10">
        <MemberTable members={members} onManage={owner ? (member) => open({ name: "manage", member }) : undefined} />
        {owner && members.length === 1 && invitations.length === 0 && (
          <div className="mt-6 rounded-sm bg-surface-muted p-6">
            <h3 className="font-display text-lg/[26px] font-semibold tracking-[-0.012em] [font-stretch:106%]">
              Por ahora solo estás tú
            </h3>
            <p className="mt-1 text-base/6 text-content-muted">
              Invita a tus vendedores y socios. Cada persona entra con su propio correo.
            </p>
          </div>
        )}
      </Section>
      {owner && invitations.length > 0 && (
        <Section title="Invitaciones pendientes" count={invitations.length} className="mt-10 lg:mt-12">
          <PendingTable
            invitations={invitations}
            onResend={({ email, role }) =>
              open({ name: "resend", invitation: { id: crypto.randomUUID(), email, role } })
            }
            onCancel={(invitation) => open({ name: "cancel", invitation })}
          />
        </Section>
      )}

      {view?.name === "invite" && (
        <InviteDialog
          members={members}
          invitations={invitations}
          items={items}
          onItems={setItems}
          returning={view.returning}
          onReview={() => setView({ name: "confirm" })}
          onClose={shared.onClose}
        />
      )}
      {view?.name === "confirm" && (
        <ConfirmDialog
          {...shared}
          invitations={items}
          onEdit={() => setView({ name: "invite", returning: true })}
          onSent={(results) => {
            setItems([]);
            finish(sentNotice(results));
          }}
        />
      )}
      {view?.name === "resend" && (
        <ConfirmDialog
          {...shared}
          invitations={[view.invitation]}
          onSent={(results) => finish(sentNotice(results))}
        />
      )}
      {view?.name === "cancel" && (
        <CancelDialog
          {...shared}
          invitation={view.invitation}
          onCancelled={() => finish(cancelledNotice(view.invitation.email))}
        />
      )}
      {view?.name === "manage" && (
        <ManageDialog
          {...shared}
          member={view.member}
          onlyOwner={view.member.you && owners === 1}
          onPick={(action) => setView({ name: "change", member: view.member, action })}
        />
      )}
      {view?.name === "change" && (
        <ChangeDialog
          {...shared}
          member={view.member}
          action={view.action}
          others={members.filter(({ id }) => id !== view.member.id)}
          onBack={() => setView({ name: "manage", member: view.member })}
          onChanged={() => (view.action.notice ? finish(view.action.notice) : setView({ name: "left" }))}
        />
      )}
      {view?.name === "left" && (
        <LeftDialog businessName={business.name} onClose={() => router.replace("/onboarding")} />
      )}
    </>
  );
}

type SectionProps = { title: string; count: number; className: string; children: ReactNode };

function Section({ title, count, className, children }: SectionProps) {
  return (
    <section className={className}>
      <h2 className="font-display text-[1.375rem]/7 font-semibold tracking-[-0.012em] [font-stretch:106%]">
        {title} <span {...bonesIf(useIsLoading())}>({count})</span>
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
