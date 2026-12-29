import { fetchPublishedRate } from "./dolarApi.ts";
import { type ExchangeRate, isReasonable, kinds, type PublishedKind, venezuelaDay } from "./exchangeRate.ts";
import { findPastRate } from "./pastRates.ts";
import { canSaveRates, saveExchangeRate } from "./exchange-rates.repository.ts";

const WAIT = 30 * 60_000;
const checks = new Map<PublishedKind, { startedAt: number; done: Promise<boolean> }>();

async function check(kind: PublishedKind, known: ExchangeRate | undefined, now: Date) {
  const today = venezuelaDay(now);
  try {
    const published = await fetchPublishedRate(kind);
    if (!isReasonable(published, known, today)) throw new Error(`Unreasonable rate ${published.rate}`);

    await saveExchangeRate(published);
    const current = published.rateOn > today && (await findPastRate(kind, known, today, now));
    if (current) await saveExchangeRate(current);
    return true;
  } catch (error) {
    console.error(`The ${kind} rate was not updated:`, error instanceof Error ? error.message : "unknown error");
    return false;
  }
}

export async function updateRates(known: ExchangeRate[], now: Date): Promise<boolean> {
  if (!canSaveRates()) return false;

  const today = venezuelaDay(now);
  const missing = kinds.filter((kind) => !known.some((rate) => rate.kind === kind && rate.rateOn === today));
  const updated = missing.map((kind) => {
    const last = checks.get(kind);
    if (last && now.getTime() - last.startedAt < WAIT) return last.done;

    const done = check(kind, known.find((rate) => rate.kind === kind), now);
    checks.set(kind, { startedAt: now.getTime(), done });
    return done;
  });

  return (await Promise.all(updated)).some(Boolean);
}
