import { shortDay, venezuelaDay } from "@/lib/days";
import { plural, type SentInvitation } from "./team";

const DAY = 86_400_000;
const VALID_DAYS = 7;
const days = (count: number) => plural(count, "día", "días");

export function describeInvitation(
  { expiresAt, emailed }: { expiresAt: string; emailed: boolean },
  now: Date,
): Pick<SentInvitation, "state" | "when" | "day"> {
  const end = new Date(expiresAt).getTime();
  const left = end - now.getTime();
  const dayOf = (time: number) => shortDay(venezuelaDay(new Date(time)), venezuelaDay(now));
  if (!emailed) return { state: "failed", when: "No se pudo enviar", day: dayOf(end - VALID_DAYS * DAY) };

  const day = dayOf(end);
  if (left > 0) return { state: "current", when: `Vence en ${days(Math.ceil(left / DAY))}`, day };

  const past = Math.floor(-left / DAY);
  return { state: "expired", when: past === 0 ? "Venció hace menos de 1 día" : `Venció hace ${days(past)}`, day };
}

const urgency = { failed: 0, expired: 1, current: 2 };

export function problemsFirst<Item extends Pick<SentInvitation, "state">>(invitations: Item[]) {
  return [...invitations].sort((a, b) => urgency[a.state] - urgency[b.state]);
}
