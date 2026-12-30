"use client";

import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { useLastPage } from "../lastPages";
import { useOutbox } from "../outbox/useOutbox";
import { sampleStock, sampleSuppliers } from "../samples";
import { useViewer } from "../useViewer";
import { InventoryBoard } from "./components/InventoryBoard";
import { SellerInventory } from "./components/SellerInventory";

export default function InventoryLoading() {
  const { businessId, seen } = useOutbox();
  const { role } = useViewer();
  const last = useLastPage<ComponentProps<typeof SellerInventory>>();
  const { stock = sampleStock, suppliers = sampleSuppliers } = seen;

  return (
    <Loading>
      {role === "seller" ? (
        <SellerInventory {...(last ?? sampleStock)} />
      ) : (
        <InventoryBoard businessId={businessId} stock={stock} suppliers={suppliers} />
      )}
    </Loading>
  );
}
