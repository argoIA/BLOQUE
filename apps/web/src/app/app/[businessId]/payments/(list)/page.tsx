import type { Metadata } from "next";
import { cookies } from "next/headers";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../components/Remember";
import { paymentsView, toListView } from "../../listViewCookie";
import { readOrders } from "../../orders/readOrders";
import { PaymentsBoard } from "../components/PaymentsBoard";
import { readPayments } from "../readPayments";

export const metadata: Metadata = { title: "Pagos · Bloque" };

export default async function PaymentsPage({ params }: PageProps<"/app/[businessId]/payments">) {
  const { businessId } = await params;
  const [orders, payments, saved] = await Promise.all([readOrders(businessId), readPayments(businessId), cookies()]);

  return (
    <>
      <Remember orders={orders} payments={payments} />
      <PaymentsBoard
        businessId={businessId}
        orders={orders}
        data={payments}
        today={venezuelaDay(new Date())}
        initialView={toListView(saved.get(paymentsView)?.value)}
      />
    </>
  );
}
