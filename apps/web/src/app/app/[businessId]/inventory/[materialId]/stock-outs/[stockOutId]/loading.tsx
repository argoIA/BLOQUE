"use client";

import { useParams } from "next/navigation";
import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../../outbox/useOutbox";
import { sampleDay, sampleMaterial, sampleStockOut } from "../../../../samples";
import { StockOutFix } from "../../../components/StockOutFix";

export default function StockOutFixLoading() {
  const { businessId, seen } = useOutbox();
  const { materialId } = useParams<{ materialId: string }>();

  return (
    <Loading>
      <StockOutFix
        businessId={businessId}
        back={`/app/${businessId}/inventory/${materialId}`}
        material={seen.stock?.materials.find(({ id }) => id === materialId) ?? sampleMaterial}
        stockOut={sampleStockOut}
        today={sampleDay}
      />
    </Loading>
  );
}
