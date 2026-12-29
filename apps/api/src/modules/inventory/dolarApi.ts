import { z } from "zod";
import { type ExchangeRate, type PublishedKind, venezuelaDay } from "./exchangeRate.ts";

const TIMEOUT = 3_000;
const sources = {
  bcv_usd: { path: "dolares/oficial", currency: "USD" },
  bcv_eur: { path: "euros/oficial", currency: "EUR" },
} as const;
const source = "BCV, por DolarAPI";

const answerSchema = z.object({
  moneda: z.string(),
  fuente: z.literal("oficial"),
  promedio: z.number().positive(),
  fechaActualizacion: z.iso.datetime({ offset: true }),
});
const historySchema = z.array(
  z.object({
    moneda: z.string().optional(),
    fuente: z.literal("oficial"),
    promedio: z.number().positive(),
    fecha: z.iso.date(),
  }),
);

async function ask(path: string): Promise<unknown> {
  const response = await fetch(`https://ve.dolarapi.com/v1/${path}`, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!response.ok) throw new Error(`DolarAPI answered ${response.status}`);
  return response.json();
}

const asText = (rate: number) => rate.toFixed(8).replace(/\.?0+$/, "");

export async function fetchPublishedRate(kind: PublishedKind): Promise<ExchangeRate> {
  const { path, currency } = sources[kind];
  const { moneda, promedio, fechaActualizacion } = answerSchema.parse(await ask(path));
  if (moneda !== currency) throw new Error("DolarAPI answered with another currency");

  return { kind, rate: asText(promedio), rateOn: venezuelaDay(new Date(fechaActualizacion)), source };
}

export async function fetchRateHistory(kind: PublishedKind): Promise<ExchangeRate[]> {
  const { path, currency } = sources[kind];
  const days = historySchema.parse(await ask(`historicos/${path}`));
  if (days.some(({ moneda }) => moneda && moneda !== currency)) throw new Error("DolarAPI answered with another currency");

  return days
    .map(({ promedio, fecha }) => ({ kind, rate: asText(promedio), rateOn: fecha, source }))
    .sort((a, b) => a.rateOn.localeCompare(b.rateOn));
}
