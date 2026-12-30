"use client";

import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { useLastPage } from "../../../lastPages";
import { useOutbox } from "../../../outbox/useOutbox";
import { sampleDay, samplePurchase } from "../../../samples";
import { PurchaseFix } from "../../components/PurchaseFix";

export default function PurchaseLoading() {
  const { businessId } = useOutbox();
  const query = useSearchParams();
  const last = useLastPage<ComponentProps<typeof PurchaseFix>>();
  const home = `/app/${businessId}/inventory`;
  const supplier = query.get("supplier");
  const back = supplier ? `${home}/suppliers/${supplier}` : `${home}/${query.get("material") ?? ""}`;

  return (
    <Loading>
      <PurchaseFix
        {...(last ?? { businessId, back, leaveTo: back, origin: null, offers: [], today: sampleDay })}
        purchase={last?.purchase ?? samplePurchase}
      />
    </Loading>
  );
}
