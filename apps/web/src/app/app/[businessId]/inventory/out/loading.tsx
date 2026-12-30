"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleDay, sampleStock } from "../../samples";
import { NewStockOut } from "../components/NewStockOut";

export default function StockOutLoading() {
  const { stock = sampleStock } = useOutbox().seen;

  return (
    <Loading>
      <NewStockOut stock={stock} today={sampleDay} />
    </Loading>
  );
}
