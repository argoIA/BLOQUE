import type { Order, Payment } from "@bloque/api/types";
import { matches, sortOrders, stateOf, sumOf } from "../orders/order";
import type { MethodFilter } from "./payment";

export const owedOrders = (orders: Order[], today: string) =>
  sortOrders(orders, today).filter((order) => matches(order, "owed", today));

export const splitOwed = (orders: Order[], today: string) => ({
  late: orders.filter((order) => stateOf(order, today) === "late"),
  soon: orders.filter((order) => stateOf(order, today) === "soon"),
});

export const owedSum = (orders: Order[]) => sumOf(orders.map(({ owed }) => owed));

const isActive = ({ status }: Payment) => status === "active";

export const receivedOf = (payments: Payment[]) => {
  const active = payments.filter(isActive);
  return { count: active.length, sum: sumOf(active.map(({ value }) => value)) };
};

export const withMethod = (payments: Payment[], method: MethodFilter) =>
  method === "all" ? payments : payments.filter((payment) => payment.method === method);

export const ofMonth = (payments: Payment[], today: string) =>
  payments.filter(({ paidOn }) => paidOn.slice(0, 7) === today.slice(0, 7));
