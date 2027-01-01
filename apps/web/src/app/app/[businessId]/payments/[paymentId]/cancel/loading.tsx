"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../outbox/useOutbox";
import { useSamplePayment } from "../../../salesSamples";
import { VoidPayment } from "../../components/VoidPayment";

export default function VoidPaymentLoading() {
  const { businessId } = useOutbox();

  return (
    <Loading>
      <VoidPayment businessId={businessId} {...useSamplePayment()} />
    </Loading>
  );
}
