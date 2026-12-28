import { plural, type SentInvitation } from "./team";

const day = 86_400_000;
const days = (count: number) => plural(count, "día", "días");

export function describeInvitation(
  { expiresAt, emailed }: { expiresAt: string; emailed: boolean },
  now: Date,
): Pick<SentInvitation, "state" | "when"> {
  const left = new Date(expiresAt).getTime() - now.getTime();
  if (!emailed) return { state: "failed", when: "No se pudo enviar" };
  if (left > 0) return { state: "current", when: `Caduca en ${days(Math.ceil(left / day))}` };

  const past = Math.floor(-left / day);
  return { state: "expired", when: past === 0 ? "Caducó hace menos de 1 día" : `Caducó hace ${days(past)}` };
}
