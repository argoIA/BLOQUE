"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../outbox/useOutbox";
import { useSamplePayment } from "../../../salesSamples";
import { PaymentBoard } from "../../components/PaymentBoard";

export default function PaymentLoading() {
  const { businessId } = useOutbox();

  return (
    <Loading>
      <PaymentBoard businessId={businessId} {...useSamplePayment()} />
    </Loading>
  );
}
