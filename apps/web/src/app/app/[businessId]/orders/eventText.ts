import type { OrderEvent } from "@bloque/api/types";
import type { ComponentProps } from "react";
import type { StatusText } from "@/components/StatusText";
import { money } from "@/lib/amounts";
import { byMethod } from "../payments/payment";

type Look = Pick<ComponentProps<typeof StatusText>, "icon" | "tone"> & { name: string; text: string | null };

const dollars = (value: string) => money(Number(value));

const fromTo = ({ previousTotal, total }: OrderEvent) =>
  previousTotal !== null && Number(previousTotal) !== Number(total)
    ? `De ${dollars(previousTotal)} a ${dollars(total)}`
    : null;

export function eventLook(event: OrderEvent): Look {
  const { kind, total, owed, method, note } = event;
  const paid = `${dollars(total)}${method ? ` ${byMethod(method)}` : ""}`;

  if (kind === "created") return { icon: "orders", tone: "default", name: "Pedido creado", text: dollars(total) };
  if (kind === "edited") return { icon: "pencil", tone: "default", name: "Pedido corregido", text: fromTo(event) };
  if (kind === "delivered") return { icon: "status-success", tone: "success", name: "Entregado", text: fromTo(event) };
  if (kind === "cancelled") return { icon: "alert-error", tone: "muted", name: "Pedido cancelado", text: note };
  if (kind === "payment_cancelled") {
    return {
      icon: "alert-error",
      tone: "muted",
      name: "Pago anulado",
      text: `${paid}. Vuelve a deber ${dollars(owed ?? "0")}`,
    };
  }
  return Number(owed) > 0
    ? { icon: "dollar", tone: "warning", name: "Pago parcial", text: `${paid}. Falta ${dollars(owed ?? "0")}` }
    : { icon: "dollar", tone: "success", name: "Pagado", text: paid };
}
