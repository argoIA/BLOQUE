"use client";

import { Loading } from "@/components/Loading";
import { venezuelaDay } from "@/lib/days";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleClients } from "../../samples";
import { sampleSale } from "../../salesSamples";
import { NewOrder } from "../components/NewOrder";

export default function NewOrderLoading() {
  const { clients = sampleClients, sale = sampleSale } = useOutbox().seen;

  return (
    <Loading>
      <NewOrder data={clients} sale={sale} today={venezuelaDay(new Date())} />
    </Loading>
  );
}
