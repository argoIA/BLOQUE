"use client";

import type { Material, Supplier } from "@bloque/api/types";
import { InnerLoading } from "../../../components/InnerLoading";
import { projected } from "../../../outbox/projected";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import { LoadFlow } from "../LoadFlow";

export type LoadBoardProps = { materials: Material[]; suppliers: Supplier[]; today: string };

export function LoadBoard({ materials, suppliers, today }: LoadBoardProps) {
  const { businessId, userId, items } = useOutbox();
  const { fix } = useFix("purchase");
  if (!items) return <InnerLoading />;

  const key = `load:${userId}:${businessId}`;
  return (
    <LoadFlow
      businessId={businessId}
      draftKey={fix ? `${key}:${fix.id}` : key}
      start={fix?.draft}
      materials={projected(materials, items)}
      suppliers={suppliers}
      today={today}
    />
  );
}
