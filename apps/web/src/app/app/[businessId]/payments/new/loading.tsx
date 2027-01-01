"use client";

import { Loading } from "@/components/Loading";
import { venezuelaDay } from "@/lib/days";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleOrders } from "../../salesSamples";
import { NewPayment } from "../components/NewPayment";

export default function NewPaymentLoading() {
  const { orders = sampleOrders } = useOutbox().seen;

  return (
    <Loading>
      <NewPayment data={orders} today={venezuelaDay(new Date())} />
    </Loading>
  );
}
