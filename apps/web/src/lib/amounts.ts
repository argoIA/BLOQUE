import type { Currency, Measure } from "@bloque/api/types";
import { parseDecimal } from "./parseDecimal";

const format = (decimals: [number, number]) =>
  new Intl.NumberFormat("de-DE", { minimumFractionDigits: decimals[0], maximumFractionDigits: decimals[1] });
const cents = format([2, 2]);
const thousandths = format([2, 3]);
const short = format([0, 2]);
const precise = format([0, 6]);

const signed = (value: number, text: string) => (value < 0 ? `−${text}` : text);

export const signs: Record<Currency, string> = { USD: "$", VES: "Bs" };
export const spokenCurrency: Record<Currency, string> = { USD: "en dólares", VES: "en bolívares" };

export const money = (value: number, currency: Currency = "USD") => {
  const text = cents.format(Math.abs(value));
  return signed(cents.format(value) === "-0,00" ? 0 : value, currency === "USD" ? `$${text}` : `Bs\u00a0${text}`);
};

export const count = (value: number) => short.format(value);

export const quantity = (value: number, measure: Measure) => {
  const shown = Math.abs(value) > 0 && Math.abs(value) < 0.01 ? precise.format(value) : count(value);
  if (measure === "kg") return `${shown}\u00a0kg`;
  return `${shown} ${value === 1 ? "unidad" : "unidades"}`;
};

export const unitPrice = (value: number) => (value < 0.1 ? `$${thousandths.format(value)}` : money(value));

export const perMeasure = (value: number, measure: Measure) =>
  `${unitPrice(value)}/${measure === "kg" ? "kg" : "unidad"}`;

export const typedMoney = (value: number) => cents.format(value);
export const typedPrice = (value: string) => format([2, 6]).format(Number(value));
export const typedNumber = (value: string) => precise.format(Number(value));

export function positive(text: string, maxDecimals?: number) {
  const value = parseDecimal(text, maxDecimals);
  return value === undefined || value === "0" ? undefined : value;
}

export const positiveNumber = (text: string) => Number(positive(text) ?? NaN);
