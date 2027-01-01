import type { Metadata } from "next";
import { Remember } from "../../../components/Remember";
import { readPayments } from "../../../payments/readPayments";
import { OrderBoard } from "../../components/OrderBoard";
import { readOrderPage } from "../../readOrders";

export const metadata: Metadata = { title: "Pedido · Bloque" };

export default async function OrderPage({ params }: PageProps<"/app/[businessId]/orders/[orderId]">) {
  const { businessId, orderId } = await params;
  const [{ client, ...read }, { payments }] = await Promise.all([
    readOrderPage(businessId, orderId),
    readPayments(businessId),
  ]);
  const page = {
    ...read,
    creditDays: client.creditDays,
    payments: payments.filter((payment) => payment.orderId === orderId),
  };

  return (
    <>
      <Remember last={{ name: "order", page }} />
      <OrderBoard {...page} />
    </>
  );
}
