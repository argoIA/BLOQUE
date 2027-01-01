"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../outbox/useOutbox";
import { sampleClients } from "../../../samples";
import { sampleSale, useSampleOrder } from "../../../salesSamples";
import { EditOrder } from "../../components/EditOrder";

export default function EditOrderLoading() {
  const { businessId, seen } = useOutbox();
  const { order, detail } = useSampleOrder();
  const client = seen.clients?.clients.find(({ id }) => id === order.clientId) ?? sampleClients.clients[0]!;

  return (
    <Loading>
      <EditOrder {...{ businessId, client, order, detail }} sale={seen.sale ?? sampleSale} />
    </Loading>
  );
}
