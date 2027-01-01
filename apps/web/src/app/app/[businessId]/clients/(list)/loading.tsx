"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleClients } from "../../samples";
import { ClientsBoard } from "../components/ClientsBoard";

export default function ClientsLoading() {
  const { businessId, seen } = useOutbox();

  return (
    <Loading>
      <ClientsBoard businessId={businessId} data={seen.clients ?? sampleClients} />
    </Loading>
  );
}
