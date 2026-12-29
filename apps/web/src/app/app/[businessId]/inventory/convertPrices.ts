import type { Currency } from "@bloque/api/types";
import { positive, positiveNumber, typedMoney } from "@/lib/amounts";
import type { Line } from "./load";

type Change = { from: Currency; to: Currency; rate: number | undefined };

export function convertPrice<Item extends Line>(item: Item, { from, to, rate }: Change): Item {
  const { price, original } = item;
  const isUntouched = original !== null && original.converted === price;

  if (from === to) {
    if (to === "USD" || !isUntouched || !rate) return item;
    const converted = typedMoney(positiveNumber(original.price) * rate);
    return { ...item, price: converted, original: { price: original.price, converted } };
  }

  if (isUntouched) return { ...item, price: original.price, original: null };
  if (!positive(price)) return item;

  const value = positiveNumber(price);
  const converted = rate ? typedMoney(to === "VES" ? value * rate : value / rate) : "";
  return { ...item, price: converted, original: { price, converted } };
}
