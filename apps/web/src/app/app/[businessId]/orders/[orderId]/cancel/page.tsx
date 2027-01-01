import type { Metadata } from "next";
import { CancelForm } from "../../components/CancelForm";
import { readPendingOrder } from "../../readOrders";

export const metadata: Metadata = { title: "Cancelar pedido · Bloque" };

export default async function CancelOrderPage({ params }: PageProps<"/app/[businessId]/orders/[orderId]/cancel">) {
  const { businessId, orderId } = await params;
  const { order, detail } = await readPendingOrder(businessId, orderId);

  return <CancelForm businessId={businessId} order={order} detail={detail} />;
}
