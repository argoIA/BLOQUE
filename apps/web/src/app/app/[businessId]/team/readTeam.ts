import type { Member, PendingInvitation } from "@bloque/api/types";
import { businessApi, readBody } from "../businessApi";
import { describeInvitation, problemsFirst } from "./invitationState";
import type { SentInvitation, TeamMember } from "./team";

export async function readTeam(businessId: string): Promise<{ members: TeamMember[]; invitations: SentInvitation[] }> {
  const { api, param } = await businessApi(businessId);
  const { members } = await readBody<{ members: Member[] }>(await api.members.$get({ param }), "members");
  if (!members.some(({ you, role }) => you && role === "owner")) return { members, invitations: [] };

  const { invitations } = await readBody<{ invitations: PendingInvitation[] }>(
    await api.invitations.$get({ param }),
    "invitations",
  );
  const now = new Date();

  return {
    members,
    invitations: problemsFirst(
      invitations.map(({ id, email, role, ...sent }) => ({ id, email, role, ...describeInvitation(sent, now) })),
    ),
  };
}
