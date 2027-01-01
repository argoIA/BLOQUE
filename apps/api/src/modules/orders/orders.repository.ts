import { change, type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { Cancellation, Delivery, NewOrder, Order, OrderChange, OrderDetail, OrderLines } from "./order.ts";

const columns: Columns = {
  id: "plain",
  code: "plain",
  client_id: "plain",
  client_name: "plain",
  status: "plain",
  created_on: "plain",
  delivered_on: "plain",
  due_on: "plain",
  cancelled_on: "plain",
  total: "decimal",
  paid: "decimal",
  owed: "decimal",
  paid_on: "plain",
  version: "plain",
};

const sent = (lines: (Omit<OrderLines[number], "price"> & { price?: string })[]) =>
  lines.map(({ productId, ...line }) => ({ product_id: productId, ...line }));

export function findOrders(session: Session, businessId: string) {
  return readRows<Order>(session, "find_orders", { target_business_id: businessId }, columns);
}

export async function findOrder(session: Session, businessId: string, id: string) {
  const [found] = await readRows<OrderDetail>(
    session,
    "find_order",
    { target_business_id: businessId, target_order_id: id },
    { ordered_total: "decimal", lines: "json", events: "json" },
  );
  const { orderedTotal, lines, events } = found!;
  return {
    orderedTotal,
    lines: lines.map(({ quantity, delivered, ...line }) => ({
      ...line,
      quantity: Number(quantity),
      delivered: delivered === null ? null : Number(delivered),
    })),
    events: events.map(({ id: event, ...rest }) => ({ ...rest, id: Number(event) })),
  } satisfies OrderDetail;
}

export function createOrder(session: Session, businessId: string, { id, clientId, lines }: NewOrder) {
  return change<{ version: number; code: string }>(session, "create_order", {
    target_business_id: businessId,
    new_order_id: id,
    target_client_id: clientId,
    new_lines: sent(lines),
  });
}

export function updateOrder(session: Session, businessId: string, id: string, { version, lines }: OrderChange) {
  return change(session, "update_order", {
    target_business_id: businessId,
    target_order_id: id,
    expected_version: version,
    new_lines: sent(lines),
  });
}

export function deliverOrder(session: Session, businessId: string, id: string, { version, lines, method }: Delivery) {
  return change(session, "deliver_order", {
    target_business_id: businessId,
    target_order_id: id,
    expected_version: version,
    received: sent(lines),
    paid_with: method,
  });
}

export function cancelOrder(session: Session, businessId: string, id: string, { version, note }: Cancellation) {
  return change(session, "cancel_order", {
    target_business_id: businessId,
    target_order_id: id,
    expected_version: version,
    reason: note,
  });
}
