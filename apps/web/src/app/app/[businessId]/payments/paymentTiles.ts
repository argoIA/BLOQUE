import type { Payment } from "@bloque/api/types";
import type { Tile } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { shortDay } from "@/lib/days";
import { rateSentence } from "../inventory/rates";
import { methodName } from "./payment";

export function paymentTiles(payment: Payment, today: string): Tile[] {
  const { value, currency, amount, rateKind, rate, paidOn, byName, method } = payment;
  const inVes = currency === "VES" && rateKind && rate;
  return [
    {
      name: "Pago",
      value: money(Number(value)),
      details: inVes
        ? [
            money(Number(amount), "VES"),
            rateSentence(rateKind, Number(rate)),
            ...(rateKind === "custom"
              ? []
              : [`${money(Number(rate), "VES")} por ${rateKind === "bcv_usd" ? "dólar" : "euro"}`]),
          ]
        : [],
    },
    { name: "Fecha", value: shortDay(paidOn, today), details: [`Por ${byName}`] },
    { name: "Cómo te pagó", value: methodName(method) },
  ];
}
