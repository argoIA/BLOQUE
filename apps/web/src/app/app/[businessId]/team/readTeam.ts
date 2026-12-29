import { notFound, redirect } from "next/navigation";
import { apiFor } from "@/lib/api";
import { readSession } from "@/lib/supabase/server";
import { describeInvitation, problemsFirst } from "./invitationState";
import type { SentInvitation, TeamMember } from "./team";

export async function readTeam(businessId: string): Promise<{ members: TeamMember[]; invitations: SentInvitation[] }> {
  const session = await readSession();
  if (!session) redirect("/login");

  const team = apiFor(session.token).businesses[":businessId"];
  const param = { businessId: encodeURIComponent(businessId) };

  const membersResponse = await team.members.$get({ param });
  if (membersResponse.status === 404) notFound();
  if (!membersResponse.ok) throw new Error("Reading the members failed");
  const { members } = await membersResponse.json();
  if (!members.some(({ you, role }) => you && role === "owner")) return { members, invitations: [] };

  const invitationsResponse = await team.invitations.$get({ param });
  if (!invitationsResponse.ok) throw new Error("Reading the invitations failed");
  const { invitations } = await invitationsResponse.json();
  const now = new Date();

  return {
    members,
    invitations: problemsFirst(
      invitations.map(({ id, email, role, ...sent }) => ({ id, email, role, ...describeInvitation(sent, now) })),
    ),
  };
}
