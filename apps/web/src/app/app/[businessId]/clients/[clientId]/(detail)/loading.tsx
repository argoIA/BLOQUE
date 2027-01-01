"use client";

import { useParams } from "next/navigation";
import { Loading } from "@/components/Loading";
import { venezuelaDay } from "@/lib/days";
import { useOutbox } from "../../../outbox/useOutbox";
import { sampleOrders } from "../../../salesSamples";
import { sampleClients } from "../../../samples";
import { ClientBoard } from "../../components/ClientBoard";

export default function ClientLoading() {
  const { businessId, seen } = useOutbox();
  const { clientId } = useParams<{ clientId: string }>();
  const client = seen.clients?.clients.find(({ id }) => id === clientId) ?? sampleClients.clients[0]!;

  return (
    <Loading>
      <ClientBoard businessId={businessId} client={client} data={seen.orders ?? sampleOrders} today={venezuelaDay(new Date())} />
    </Loading>
  );
}
