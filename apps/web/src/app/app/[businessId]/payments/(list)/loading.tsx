"use client";

import { Loading } from "@/components/Loading";
import { venezuelaDay } from "@/lib/days";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleOrders, samplePayments } from "../../salesSamples";
import { sampleDay } from "../../samples";
import { PaymentsBoard } from "../components/PaymentsBoard";

export default function PaymentsLoading() {
  const { businessId, seen } = useOutbox();
  const { orders = sampleOrders, payments = samplePayments } = seen;
  const today = seen.orders ? venezuelaDay(new Date()) : sampleDay;

  return (
    <Loading>
      <PaymentsBoard businessId={businessId} orders={orders} data={payments} today={today} />
    </Loading>
  );
}
