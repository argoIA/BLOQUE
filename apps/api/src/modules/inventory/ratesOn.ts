import type { Session } from "../../lib/session.ts";
import { type ExchangeRate, kinds, venezuelaDay } from "./exchangeRate.ts";
import { findExchangeRates } from "./exchange-rates.repository.ts";
import { savePastRates } from "./pastRates.ts";
import type { RateKind } from "./purchase.ts";
import { updateRates } from "./updateRates.ts";

export async function ratesOn(session: Session, on: string, now: Date): Promise<ExchangeRate[]> {
  const rates = await findExchangeRates(session, on);
  if (kinds.every((kind) => rates.some((rate) => rate.kind === kind && rate.rateOn === on))) return rates;

  const updated = await (on === venezuelaDay(now) ? updateRates(rates, now) : savePastRates(rates, on, now));
  return updated ? findExchangeRates(session, on) : rates;
}

export async function prepareRate(session: Session, rateKind: RateKind | null, day: string) {
  const now = new Date();
  if (rateKind === null || rateKind === "custom" || day > venezuelaDay(now)) return;
  await ratesOn(session, day, now);
}
