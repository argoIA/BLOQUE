import type { ExchangeRate } from "@bloque/api/types";
import type { RatesByDay } from "./rates";

const key = "bloque-rates";

export function recallRates(): RatesByDay {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") as RatesByDay;
  } catch {
    return {};
  }
}

export function rememberRates(day: string, rates: ExchangeRate[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ [day]: rates }));
  } catch {
    return;
  }
}
