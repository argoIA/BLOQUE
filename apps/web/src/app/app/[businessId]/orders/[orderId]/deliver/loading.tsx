"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../outbox/useOutbox";
import { useSampleOrder } from "../../../salesSamples";
import { DeliverForm } from "../../components/DeliverForm";

export default function DeliverOrderLoading() {
  const { businessId } = useOutbox();
  const { order, detail, today } = useSampleOrder();

  return (
    <Loading>
      <DeliverForm businessId={businessId} order={order} detail={detail} creditDays={15} today={today} />
    </Loading>
  );
}
