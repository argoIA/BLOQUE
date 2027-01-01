"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../outbox/useOutbox";
import { useSampleOrder } from "../../../salesSamples";
import { CancelForm } from "../../components/CancelForm";

export default function CancelOrderLoading() {
  const { businessId } = useOutbox();
  const { order, detail } = useSampleOrder();

  return (
    <Loading>
      <CancelForm businessId={businessId} order={order} detail={detail} />
    </Loading>
  );
}
