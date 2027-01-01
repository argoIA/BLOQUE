import type { Order, OrderDetail } from "@bloque/api/types";
import type { Tile } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { longDay } from "@/lib/days";
import type { OrderProduct } from "./components/OrderProducts";
import { dueText, isPartlyPaid, stateOf } from "./order";
import { totalOf } from "./orderDraft";

export const termFromDelivery = (creditDays: number | null) =>
  creditDays === null ? "Al entregar" : `${creditDays} ${creditDays === 1 ? "día" : "días"} desde la entrega`;

function billTile(order: Order, creditDays: number | null, today: string): Tile {
  const name = "Cobro";
  const state = stateOf(order, today);
  const { paidOn, dueOn } = order;
  if (state === "pending") return { name, value: termFromDelivery(creditDays) };
  if (state === "cancelled") return { name, value: "No se cobra" };
  if (state === "paid") {
    return { name, value: "Pagado", tone: "success", icon: "dollar", details: paidOn ? [longDay(paidOn, today)] : [] };
  }
  const isLate = state === "late";
  return {
    name,
    value: dueText(dueOn ?? today, today),
    details: [longDay(dueOn ?? today, today)],
    icon: isLate ? "alert-warning" : "alert-info",
    tone: isLate ? "warning" : undefined,
    isFramed: true,
  };
}

export function orderTiles(order: Order, creditDays: number | null, today: string): Tile[] {
  return [
    { name: "Total", value: money(Number(order.total)) },
    ...(isPartlyPaid(order)
      ? [{ name: "Falta", value: money(Number(order.owed)), details: [`Ya pagó ${money(Number(order.paid))}`] }]
      : []),
    billTile(order, creditDays, today),
  ];
}

export const productsOf = ({ lines }: Pick<OrderDetail, "lines">): OrderProduct[] =>
  lines.map(({ productId: id, name, price, quantity, delivered }) => ({
    id,
    name,
    price,
    quantity: delivered ?? quantity,
    asked: quantity,
    total: totalOf(String(delivered ?? quantity), price),
  }));
