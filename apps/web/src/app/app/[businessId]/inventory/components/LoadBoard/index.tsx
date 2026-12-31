"use client";

import type { Supplier } from "@bloque/api/types";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Loading } from "@/components/Loading";
import { useInBrowser } from "@/lib/useInBrowser";
import type { StockData } from "../../../outbox/projected";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import { useStock } from "../../../outbox/useStock";
import { LoadFlow } from "../LoadFlow";

type LoadBoardProps = { stock: StockData; suppliers: Supplier[]; today: string };

export function LoadBoard({ stock, suppliers, today }: LoadBoardProps) {
  const { businessId, userId, items } = useOutbox();
  const materials = useStock(stock);
  const { fix } = useFix("purchase");
  const params = useSearchParams();
  const [asked] = useState(() => params.get("supplier"));

  const isInBrowser = useInBrowser();

  const key = `load:${userId}:${businessId}`;
  const flow = (
    <LoadFlow
      key={String(isInBrowser)}
      businessId={businessId}
      draftKey={!isInBrowser ? "" : fix ? `${key}:${fix.id}` : key}
      start={fix?.draft}
      from={fix ? undefined : suppliers.find(({ id }) => id === asked)}
      materials={materials}
      suppliers={suppliers}
      today={today}
    />
  );

  return items ? flow : <Loading>{flow}</Loading>;
}
