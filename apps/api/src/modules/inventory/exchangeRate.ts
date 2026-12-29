import { z } from "zod";

export type PublishedKind = "bcv_usd" | "bcv_eur";
export type ExchangeRate = { kind: PublishedKind; rate: string; rateOn: string; source: string };

const dayInVenezuela = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Caracas" });
const DAY = 86_400_000;

export const venezuelaDay = (moment: Date) => dayInVenezuela.format(moment);
const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY;

export const rateDateSchema = z.object({ on: z.iso.date().optional() });

export function isReasonable(published: ExchangeRate, known: ExchangeRate | undefined, today: string) {
  const rate = Number(published.rate);
  if (!(rate > 0 && rate < 10_000_000)) return false;
  if (Math.abs(daysBetween(today, published.rateOn)) > 15) return false;
  if (!known || daysBetween(known.rateOn, today) > 30) return true;

  const change = rate / Number(known.rate);
  return change > 0.5 && change < 2;
}
