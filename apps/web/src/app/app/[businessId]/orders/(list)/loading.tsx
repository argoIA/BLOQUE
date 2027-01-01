"use client";

import { Loading } from "@/components/Loading";
import { venezuelaDay } from "@/lib/days";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleDay } from "../../samples";
import { sampleOrders } from "../../salesSamples";
import { OrdersBoard } from "../components/OrdersBoard";

export default function OrdersLoading() {
  const { businessId, seen } = useOutbox();
  const today = seen.orders ? venezuelaDay(new Date()) : sampleDay;

  return (
    <Loading>
      <OrdersBoard businessId={businessId} data={seen.orders ?? sampleOrders} today={today} />
    </Loading>
  );
}
