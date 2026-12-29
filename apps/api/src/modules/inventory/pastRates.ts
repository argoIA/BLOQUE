import { fetchRateHistory } from "./dolarApi.ts";
import { type ExchangeRate, isIsolatedJump, isReasonable, kinds, type PublishedKind } from "./exchangeRate.ts";
import { canSaveRates, saveExchangeRate } from "./exchange-rates.repository.ts";

const WAIT = 30 * 60_000;
type History = { askedAt: number; days: Promise<ExchangeRate[]>; until: string };
const histories = new Map<PublishedKind, History>();

function reportFailure(kind: PublishedKind, error: unknown) {
  console.error(`The past ${kind} rates were not read:`, error instanceof Error ? error.message : "unknown error");
}

function historyOf(kind: PublishedKind, on: string, now: Date) {
  const last = histories.get(kind);
  if (last && (last.until >= on || now.getTime() - last.askedAt < WAIT)) return last.days;

  const history: History = { askedAt: now.getTime(), until: "", days: Promise.resolve([]) };
  history.days = fetchRateHistory(kind)
    .then((days) => {
      history.until = days.at(-1)?.rateOn ?? "";
      return days.filter((day, index) => !isIsolatedJump(day, days[index - 1], days[index + 1]));
    })
    .catch((error: unknown) => {
      reportFailure(kind, error);
      return [];
    });
  histories.set(kind, history);
  return history.days;
}

export async function findPastRate(kind: PublishedKind, known: ExchangeRate | undefined, on: string, now: Date) {
  if (known?.rateOn === on) return undefined;

  const days = await historyOf(kind, on, now);
  const rate = days.findLast(({ rateOn }) => rateOn <= on);
  if (!rate || (known && rate.rateOn <= known.rateOn) || !isReasonable(rate, known, on)) return undefined;
  return rate;
}

export async function savePastRates(known: ExchangeRate[], on: string, now: Date): Promise<boolean> {
  if (!canSaveRates()) return false;

  const saved = kinds.map(async (kind) => {
    try {
      const rate = await findPastRate(kind, known.find((one) => one.kind === kind), on, now);
      if (rate) await saveExchangeRate(rate);
      return Boolean(rate);
    } catch (error) {
      reportFailure(kind, error);
      return false;
    }
  });
  return (await Promise.all(saved)).some(Boolean);
}
