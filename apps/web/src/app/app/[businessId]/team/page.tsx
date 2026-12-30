import type { Metadata } from "next";
import { readMembership } from "../membership";
import { TeamBoard } from "./components/TeamBoard";
import { readTeam } from "./readTeam";
import { Remember } from "../components/Remember";

export const metadata: Metadata = { title: "Equipo · Bloque" };

export default async function TeamPage({ params }: PageProps<"/app/[businessId]/team">) {
  const { business } = await readMembership((await params).businessId);
  const { members, invitations } = await readTeam(business.id);

  const page = {
    business,
    members,
    invitations,
  };

  return (
    <>
      <Remember last={{ name: "team", page }} />
      <TeamBoard {...page} />
    </>
  );
}
