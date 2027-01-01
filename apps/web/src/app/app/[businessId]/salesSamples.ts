import type { Order, OrderDetail, Payment } from "@bloque/api/types";
import { useParams } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import type { OrdersData, SaleData } from "./orders/order";
import { useOutbox } from "./outbox/useOutbox";
import type { PaymentsData } from "./payments/payment";
import { blank, sampleDay, sampleProducts, several } from "./samples";

export const sampleOrders: OrdersData = {
  at: 0,
  orders: several((id): Order => ({
    id,
    code: blank(7),
    clientId: "sample-0",
    clientName: blank(14),
    status: "delivered",
    createdOn: sampleDay,
    deliveredOn: sampleDay,
    dueOn: sampleDay,
    cancelledOn: null,
    total: "100",
    paid: "0",
    owed: "100",
    paidOn: null,
    version: 1,
  })),
};

export const sampleSale: SaleData = { products: sampleProducts, at: 0 };

export const sampleDetail: OrderDetail = {
  orderedTotal: "100",
  lines: several((id) => ({ productId: id, name: blank(14), quantity: 10, delivered: null, price: "10" })),
  events: [
    {
      id: 1,
      kind: "created",
      total: "100",
      previousTotal: null,
      owed: null,
      method: null,
      note: null,
      happenedAt: sampleDay,
      by: blank(11),
    },
  ],
};

export const samplePayments: PaymentsData = {
  at: 0,
  payments: several((id): Payment => ({
    id,
    orderId: "sample-0",
    code: blank(7),
    clientName: blank(14),
    value: "100",
    currency: "USD",
    amount: "100",
    rateKind: null,
    rate: null,
    rateOn: null,
    method: "cash",
    paidOn: sampleDay,
    status: "active",
    cancelledOn: null,
    isWhole: true,
    owed: "0",
    version: 1,
    byName: blank(11),
  })),
};

export function useSampleOrder() {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useOutbox().seen;
  const known = orders?.orders.find(({ id }) => id === orderId);
  return {
    order: known ?? sampleOrders.orders[0]!,
    detail: sampleDetail,
    today: known ? venezuelaDay(new Date()) : sampleDay,
  };
}

export function useSamplePayment() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const { payments } = useOutbox().seen;
  const known = payments?.payments.find(({ id }) => id === paymentId);
  return { payment: known ?? samplePayments.payments[0]!, today: known ? venezuelaDay(new Date()) : sampleDay };
}
