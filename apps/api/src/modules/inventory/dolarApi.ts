import { z } from "zod";
import { type ExchangeRate, type PublishedKind, venezuelaDay } from "./exchangeRate.ts";

const TIMEOUT = 3_000;
const sources = {
  bcv_usd: { url: "https://ve.dolarapi.com/v1/dolares/oficial", currency: "USD" },
  bcv_eur: { url: "https://ve.dolarapi.com/v1/euros/oficial", currency: "EUR" },
} as const;

const answerSchema = z.object({
  moneda: z.string(),
  fuente: z.literal("oficial"),
  promedio: z.number().positive(),
  fechaActualizacion: z.iso.datetime({ offset: true }),
});

export async function fetchPublishedRate(kind: PublishedKind): Promise<ExchangeRate> {
  const { url, currency } = sources[kind];
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!response.ok) throw new Error(`DolarAPI answered ${response.status}`);

  const answer = answerSchema.parse(await response.json());
  if (answer.moneda !== currency) throw new Error("DolarAPI answered with another currency");

  return {
    kind,
    rate: answer.promedio.toFixed(8).replace(/\.?0+$/, ""),
    rateOn: venezuelaDay(new Date(answer.fechaActualizacion)),
    source: "BCV, por DolarAPI",
  };
}
