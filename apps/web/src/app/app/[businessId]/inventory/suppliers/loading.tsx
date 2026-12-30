"use client";

import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { useLastPage } from "../../lastPages";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleDay, sampleSuppliers } from "../../samples";
import { SupplierList } from "../components/SupplierList";

export default function SuppliersLoading() {
  const { businessId, seen } = useOutbox();
  const last = useLastPage<ComponentProps<typeof SupplierList>>();
  const { suppliers = sampleSuppliers } = seen;

  return (
    <Loading>
      <SupplierList
        {...(last ?? { home: `/app/${businessId}/inventory`, suppliers, prices: [], today: sampleDay })}
      />
    </Loading>
  );
}
