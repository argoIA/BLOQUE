import type { SentInvitation, TeamMember } from "./team/team";

export type HomeItem = { id: string; title: string; text: string; tone?: "error" | "warning" };
export type Home = { title: string; items: HomeItem[] } | { title: string; text: string };

type Team = {
  members: Pick<TeamMember, "you" | "role">[];
  invitations: Pick<SentInvitation, "id" | "email" | "state">[];
};

const problems = {
  failed: { title: "No se pudo enviar una invitación", tone: "error" },
  expired: { title: "Caducó una invitación", tone: "warning" },
} as const;

export function homeFor({ members, invitations }: Team, businessName: string): Home {
  if (!members.some(({ you, role }) => you && role === "owner")) {
    return {
      title: "Qué puedes ver",
      items: [{ id: "team", title: "Tu equipo", text: `Con quién trabajas en ${businessName}.` }],
    };
  }

  const pending = (["failed", "expired"] as const).flatMap((state) =>
    invitations
      .filter((invitation) => invitation.state === state)
      .map(({ id, email }): HomeItem => ({ id, text: email, ...problems[state] })),
  );
  if (pending.length > 0) return { title: `Por atender (${pending.length})`, items: pending };

  if (members.length === 1 && invitations.length === 0) {
    return {
      title: "Prepara tu negocio",
      items: [{ id: "invite", title: "Invita a tu equipo", text: "Cada persona entra con su propio correo." }],
    };
  }

  return { title: "Todo en orden", text: "No tienes nada por atender." };
}
