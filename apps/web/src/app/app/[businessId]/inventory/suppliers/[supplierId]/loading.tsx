"use client";

import { useParams } from "next/navigation";
import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { useLastPage } from "../../../lastPages";
import { useOutbox } from "../../../outbox/useOutbox";
import { sampleDay, samplePrices, sampleSuppliers } from "../../../samples";
import { SupplierBoard } from "../../components/SupplierBoard";

export default function SupplierLoading() {
  const { businessId, seen } = useOutbox();
  const { supplierId } = useParams<{ supplierId: string }>();
  const last = useLastPage<ComponentProps<typeof SupplierBoard>>();
  const supplier = seen.suppliers?.find(({ id }) => id === supplierId) ?? sampleSuppliers[0]!;

  return (
    <Loading>
      <SupplierBoard
        {...(last ?? {
          businessId,
          home: `/app/${businessId}/inventory`,
          supplier,
          prices: samplePrices,
          today: sampleDay,
        })}
      />
    </Loading>
  );
}
