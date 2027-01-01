"use client";

import { useSearchParams } from "next/navigation";
import { Loading } from "@/components/Loading";
import { useInBrowser } from "@/lib/useInBrowser";
import type { ClientsData } from "../../../clients/client";
import { LastSeen } from "../../../components/LastSeen";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import type { SaleData } from "../../order";
import { draftFrom } from "../../orderDraft";
import { useSale } from "../../useSale";
import { ClientPick } from "../ClientPick";
import { OrderForm } from "../OrderForm";

type NewOrderProps = { data: ClientsData; sale: SaleData; today: string };

export function NewOrder({ data: { clients, at }, sale, today }: NewOrderProps) {
  const { businessId, userId, items } = useOutbox();
  const params = useSearchParams();
  const { fix } = useFix("order");
  const isInBrowser = useInBrowser();
  const products = useSale(sale);
  const base = `/app/${businessId}`;
  const clientId = fix?.content.clientId ?? params.get("client");
  const client = clients.find(({ id }) => id === clientId);
  const back = fix
    ? `${base}/orders`
    : params.get("from") === "client"
      ? `${base}/clients/${clientId}`
      : `${base}/orders/new`;

  const view = client ? (
    <OrderForm
      key={`${client.id} ${isInBrowser}`}
      businessId={businessId}
      client={client}
      products={products}
      start={draftFrom(client.lastOrder?.lines ?? [])}
      back={back}
      fix={fix ?? undefined}
      draftKey={isInBrowser && !fix ? `order:${userId}:${businessId}:${client.id}` : undefined}
      notices={<LastSeen at={Math.min(at, sale.at)} />}
    />
  ) : (
    <ClientPick businessId={businessId} clients={clients} at={at} today={today} />
  );

  return items ? view : <Loading>{view}</Loading>;
}
