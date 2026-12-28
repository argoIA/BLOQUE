import type { NewInvitation, SentInvitation, TeamMember } from "./team";

const emailFormat = /^(?!\.)(?!.*\.\.)[\w'+.-]*[\w+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/;
const limit = 100;

type Team = { members: Pick<TeamMember, "email">[]; invitations: Pick<SentInvitation, "email" | "role" | "state">[] };
export type EmailReading = { items: NewInvitation[]; draft: string; problem: string; skipped: string };

function wordsOf(text: string) {
  return text
    .replace(/[^,;\n<>]*<([^<>\s]+@[^<>\s]+)>/g, " $1 ")
    .split(/[\s,;]+/)
    .map((word) => word.toLowerCase())
    .filter(Boolean);
}

function sentence(emails: string[], one: string, many: string) {
  return emails.length === 0 ? [] : [`${emails.join(", ")} ${emails.length === 1 ? one : many}`];
}

export function readEmails(text: string, current: NewInvitation[], team: Team, newId: () => string): EmailReading {
  const items = [...current];
  const wrong: string[] = [];
  const members: string[] = [];
  const invited: string[] = [];
  const repeated: string[] = [];
  const extra: string[] = [];

  for (const email of new Set(wordsOf(text))) {
    const sent = team.invitations.find((invitation) => invitation.email === email);
    if (!emailFormat.test(email)) wrong.push(email);
    else if (team.members.some((member) => member.email.toLowerCase() === email)) members.push(email);
    else if (items.some((item) => item.email === email)) repeated.push(email);
    else if (sent?.state === "current") invited.push(email);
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
    skipped: [
      ...sentence(
        members,
        "ya es parte del equipo. No le enviaremos nada.",
        "ya son parte del equipo. No les enviaremos nada.",
      ),
      ...sentence(
        invited,
        "ya tiene una invitación vigente. No le enviaremos otra.",
        "ya tienen una invitación vigente. No les enviaremos otra.",
      ),
      ...sentence(repeated, "ya está en la lista.", "ya están en la lista."),
    ].join(" "),
  };
}
