import type { Metadata } from "next";
import { DeliverForm } from "../../components/DeliverForm";
import { readPendingOrder } from "../../readOrders";

export const metadata: Metadata = { title: "Entregar pedido · Bloque" };

export default async function DeliverOrderPage({ params }: PageProps<"/app/[businessId]/orders/[orderId]/deliver">) {
  const { businessId, orderId } = await params;
  const { order, detail, client, today } = await readPendingOrder(businessId, orderId);

  return (
    <DeliverForm businessId={businessId} order={order} detail={detail} creditDays={client.creditDays} today={today} />
  );
}
