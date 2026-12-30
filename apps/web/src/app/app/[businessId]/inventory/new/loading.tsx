"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleDay, sampleStock, sampleSuppliers } from "../../samples";
import { LoadBoard } from "../components/LoadBoard";

export default function NewLoadLoading() {
  const { stock = sampleStock, suppliers = sampleSuppliers } = useOutbox().seen;

  return (
    <Loading>
      <LoadBoard stock={stock} suppliers={suppliers} today={sampleDay} />
    </Loading>
  );
}
