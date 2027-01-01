import type { Metadata } from "next";
import { EditOrder } from "../../components/EditOrder";
import { readPendingOrder, readSale } from "../../readOrders";

export const metadata: Metadata = { title: "Corregir pedido · Bloque" };

export default async function EditOrderPage({ params }: PageProps<"/app/[businessId]/orders/[orderId]/edit">) {
  const { businessId, orderId } = await params;
  const [{ order, detail, client }, sale] = await Promise.all([
    readPendingOrder(businessId, orderId),
    readSale(businessId),
  ]);

  return <EditOrder {...{ businessId, client, order, detail, sale }} />;
}
