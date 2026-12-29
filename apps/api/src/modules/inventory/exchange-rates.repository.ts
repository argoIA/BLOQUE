import { createClient } from "@supabase/supabase-js";
import { required } from "../../lib/env.ts";
import type { Session } from "../../lib/session.ts";
import { supabaseFor } from "../../lib/supabase.ts";
import type { ExchangeRate } from "./exchangeRate.ts";

type RateRow = { kind: ExchangeRate["kind"]; rate: string; rate_on: string; source: string };

export async function findExchangeRates({ token }: Session, on: string): Promise<ExchangeRate[]> {
  const { data } = await supabaseFor(token)
    .rpc("find_exchange_rates", { on_date: on })
    .select("kind, rate::text, rate_on, source")
    .throwOnError();

  return (data as unknown as RateRow[]).map(({ kind, rate, rate_on, source }) => ({
    kind,
    rate: rate.includes(".") ? rate.replace(/\.?0+$/, "") : rate,
    rateOn: rate_on,
    source,
  }));
}

export const canSaveRates = () => Boolean(process.env.SUPABASE_SECRET_KEY);

export async function saveExchangeRate({ kind, rate, rateOn, source }: ExchangeRate) {
  const client = createClient(required("SUPABASE_URL"), required("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  await client
    .rpc("save_exchange_rate", {
      published_kind: kind,
      published_on: rateOn,
      published_rate: rate,
      published_source: source,
    })
    .throwOnError();
}
