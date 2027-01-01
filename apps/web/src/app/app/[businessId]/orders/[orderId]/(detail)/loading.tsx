"use client";

import { Loading } from "@/components/Loading";
import { useLastPage } from "../../../lastPages";
import { useOutbox } from "../../../outbox/useOutbox";
import { useSampleOrder } from "../../../salesSamples";
import { OrderBoard } from "../../components/OrderBoard";

export default function OrderLoading() {
  const { businessId } = useOutbox();
  const last = useLastPage("order");
  const sample = useSampleOrder();

  return (
    <Loading>
      <OrderBoard {...(last ?? { ...sample, businessId, creditDays: 15, payments: [] })} />
    </Loading>
  );
}
