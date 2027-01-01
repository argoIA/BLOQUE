"use client";

import { useParams } from "next/navigation";
import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../outbox/useOutbox";
import { sampleClients } from "../../../samples";
import { ClientForm } from "../../components/ClientForm";

export default function EditClientLoading() {
  const { businessId, seen } = useOutbox();
  const { clientId } = useParams<{ clientId: string }>();
  const { clients = sampleClients } = seen;
  const client = clients.clients.find(({ id }) => id === clientId) ?? sampleClients.clients[0]!;

  return (
    <Loading>
      <ClientForm businessId={businessId} data={clients} client={client} />
    </Loading>
  );
}
