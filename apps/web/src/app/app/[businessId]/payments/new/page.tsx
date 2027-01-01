import type { Metadata } from "next";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../components/Remember";
import { readOrders } from "../../orders/readOrders";
import { NewPayment } from "../components/NewPayment";

export const metadata: Metadata = { title: "Registrar pago · Bloque" };

export default async function NewPaymentPage({ params }: PageProps<"/app/[businessId]/payments/new">) {
  const orders = await readOrders((await params).businessId);

  return (
    <>
      <Remember orders={orders} />
      <NewPayment data={orders} today={venezuelaDay(new Date())} />
    </>
  );
}
