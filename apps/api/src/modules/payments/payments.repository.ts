import { change, type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { NewPayment, Payment } from "./payment.ts";

const columns: Columns = {
  id: "plain",
  order_id: "plain",
  code: "plain",
  client_name: "plain",
  value: "decimal",
  currency: "plain",
  amount: "decimal",
  rate_kind: "plain",
  rate: "decimal",
  rate_on: "plain",
  method: "plain",
  paid_on: "plain",
  status: "plain",
  cancelled_on: "plain",
  is_whole: "plain",
  owed: "decimal",
  version: "plain",
  by_name: "plain",
};

export function findPayments(session: Session, businessId: string) {
  return readRows<Payment>(session, "find_payments", { target_business_id: businessId }, columns);
}

export function registerPayment(session: Session, businessId: string, payment: NewPayment) {
  return change<{ version: number; value: string; owed: string }>(session, "register_payment", {
    target_business_id: businessId,
    new_payment_id: payment.id,
    target_order_id: payment.orderId,
    is_whole: payment.isWhole,
    paid_amount: payment.amount,
    paid_currency: payment.currency,
    paid_with: payment.method,
    paid_day: payment.paidOn,
    chosen_rate_kind: payment.rateKind,
    custom_rate: payment.rate,
  });
}

export function cancelPayment(session: Session, businessId: string, id: string, version: number) {
  return change(session, "cancel_payment", {
    target_business_id: businessId,
    target_payment_id: id,
    expected_version: version,
  });
}
