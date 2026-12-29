import type { ExchangeRate, RateKind } from "@bloque/api/types";
import { count, positiveNumber } from "@/lib/amounts";
import type { Payment } from "./load";

export type RatesByDay = Record<string, ExchangeRate[] | "unreachable">;
export type UsedRate = { value: number; rateOn: string | null; isStale: boolean };

export const rateNames: Record<RateKind, string> = {
  bcv_usd: "Dólar BCV",
  bcv_eur: "Euro BCV",
  custom: "Otra tasa",
};
export const rateUnits = { bcv_usd: "dólar", bcv_eur: "euro" };

export function rateFor({ rateKind, customRate, day }: Payment, known: RatesByDay): UsedRate | null {
  if (rateKind === "custom") {
    const value = positiveNumber(customRate);
    return value > 0 ? { value, rateOn: null, isStale: false } : null;
  }

  const published = known[day];
  const isStale = published === "unreachable";
  const options = isStale ? Object.values(known).flatMap((rates) => (rates === "unreachable" ? [] : rates)) : published;
  const latest = (options ?? [])
    .filter(({ kind, rateOn }) => kind === rateKind && rateOn <= day)
    .sort((a, b) => b.rateOn.localeCompare(a.rateOn))[0];

  return latest ? { value: Number(latest.rate), rateOn: latest.rateOn, isStale } : null;
}

export const isRateMissing = ({ currency, rateKind, day }: Payment, known: RatesByDay, rate: UsedRate | null) =>
  currency === "VES" && rateKind !== "custom" && rate === null && known[day] !== undefined;

export const toUsd = (price: number, { currency }: Payment, rate: UsedRate | null) =>
  currency === "USD" ? price : price / (rate?.value ?? NaN);

export const rateSentence = (rateKind: RateKind, value: number) =>
  rateKind === "custom" ? `a tasa ${count(value)}` : rateKind === "bcv_usd" ? "a dólar BCV" : "a euro BCV";
