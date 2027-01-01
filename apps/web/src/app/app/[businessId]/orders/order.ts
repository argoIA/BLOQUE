import type { Order, SellerProduct } from "@bloque/api/types";
import { daysBetween } from "@/lib/days";

export type OrdersData = { orders: Order[]; at: number };
export type SaleData = { products: SellerProduct[]; at: number };
export type OrderStateName = "pending" | "late" | "soon" | "paid" | "cancelled";
export type OrderFilter = "all" | "pending" | "owed" | "paid";

type Dated = Pick<Order, "status" | "owed" | "dueOn">;

const turns: Record<OrderStateName, number> = { pending: 0, late: 1, soon: 1, paid: 2, cancelled: 3 };

export const filters: { value: OrderFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "pending", label: "Por entregar" },
  { value: "owed", label: "Por cobrar" },
  { value: "paid", label: "Pagados" },
];

export function stateOf({ status, owed, dueOn }: Dated, today: string): OrderStateName {
  if (status !== "delivered") return status;
  if (Number(owed) <= 0) return "paid";
  return dueOn !== null && dueOn < today ? "late" : "soon";
}

export function dueText(dueOn: string, today: string) {
  const left = daysBetween(today, dueOn);
  if (left === 0) return "Vence hoy";
  if (left === 1) return "Vence mañana";
  if (left === -1) return "Venció ayer";
  return left > 0 ? `Vence en ${left} días` : `Venció hace ${-left} días`;
}

const lastDay = (order: Order) => order.cancelledOn ?? order.paidOn ?? order.createdOn;

export function sortOrders(orders: Order[], today: string) {
  return [...orders].sort((one, other) => {
    const [state, otherState] = [stateOf(one, today), stateOf(other, today)];
    if (turns[state] !== turns[otherState]) return turns[state] - turns[otherState];
    if (turns[state] === 0) return one.createdOn.localeCompare(other.createdOn);
    if (turns[state] === 1) return (one.dueOn ?? "").localeCompare(other.dueOn ?? "");
    return lastDay(other).localeCompare(lastDay(one));
  });
}

export function matches(order: Dated, filter: OrderFilter, today: string) {
  const state = stateOf(order, today);
  if (filter === "all") return true;
  return filter === "owed" ? state === "late" || state === "soon" : state === filter;
}

export const withName = (orders: Order[]) =>
  orders.map((order) => ({ ...order, name: `${order.clientName} ${order.code}` }));

export const isPartlyPaid = ({ paid, owed }: Pick<Order, "paid" | "owed">) => Number(paid) > 0 && Number(owed) > 0;

export const sumOf = (values: string[]) =>
  values.reduce((sum, value) => sum + Math.round(Number(value) * 100), 0) / 100;

export const countText = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
