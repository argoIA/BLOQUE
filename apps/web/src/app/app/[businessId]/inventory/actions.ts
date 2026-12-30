"use server";

import type { ExchangeRate } from "@bloque/api/types";
import { apiFor } from "@/lib/api";
import { attempt, type ActionResult } from "@/lib/attempt";

export async function readRates(on: string): Promise<ActionResult<ExchangeRate[]>> {
  return attempt<ExchangeRate[]>(async (token) => {
    const response = await apiFor(token)["exchange-rates"].$get({ query: { on } });
    if (!response.ok) return { status: "failed" };
    const { rates } = (await response.json()) as { rates: ExchangeRate[] };
    return { status: "done", value: rates };
  });
}
