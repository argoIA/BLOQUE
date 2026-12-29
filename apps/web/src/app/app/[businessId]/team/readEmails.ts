import type { NewInvitation, SentInvitation, TeamMember } from "./team";

const emailFormat = /^(?!\.)(?!.*\.\.)[\w'+.-]*[\w+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/;
const limit = 100;

type Team = { members: Pick<TeamMember, "email">[]; invitations: Pick<SentInvitation, "email" | "role" | "state">[] };
export type EmailReading = { items: NewInvitation[]; draft: string; problem: string; skipped: string[] };

function wordsOf(text: string) {
  return text
    .replace(/[^,;\n<>]*<([^<>\s]+@[^<>\s]+)>/g, " $1 ")
    .split(/[\s,;]+/)
    .map((word) => word.toLowerCase())
    .filter(Boolean);
}

export function readEmails(text: string, current: NewInvitation[], team: Team, newId: () => string): EmailReading {
  const items = [...current];
  const wrong: string[] = [];
  const skipped: string[] = [];
  const extra: string[] = [];
  const skip = (email: string, reason: string) => skipped.push(`${email} ${reason}`);

  for (const email of new Set(wordsOf(text))) {
    const sent = team.invitations.find((invitation) => invitation.email === email);
    if (!emailFormat.test(email)) wrong.push(email);
    else if (team.members.some((member) => member.email.toLowerCase() === email)) skip(email, "ya es parte del equipo.");
    else if (items.some((item) => item.email === email)) skip(email, "ya está en la lista.");
    else if (sent?.state === "current") skip(email, "ya tiene una invitación vigente.");
    else if (items.length >= limit) extra.push(email);
    else items.push({ id: newId(), email, role: sent?.role ?? "seller" });
  }

  return {
    items,
    draft: [...wrong, ...extra].join(", "),
    problem: [
      ...(wrong.length ? [`Revisa «${wrong.join(", ")}». Debe verse así: nombre@correo.com`] : []),
      ...(extra.length ? [`Puedes invitar hasta ${limit} personas a la vez. Envía estas y después añade el resto.`] : []),
    ].join(" "),
    skipped,
  };
}
