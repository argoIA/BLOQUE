import type { Metadata } from "next";
import { cookies } from "next/headers";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../components/Remember";
import { ordersView, toListView } from "../../listViewCookie";
import { OrdersBoard } from "../components/OrdersBoard";
import { readOrders } from "../readOrders";

export const metadata: Metadata = { title: "Pedidos · Bloque" };

export default async function OrdersPage({ params }: PageProps<"/app/[businessId]/orders">) {
  const { businessId } = await params;
  const [orders, saved] = await Promise.all([readOrders(businessId), cookies()]);

  return (
    <>
      <Remember orders={orders} />
      <OrdersBoard
        businessId={businessId}
        data={orders}
        today={venezuelaDay(new Date())}
        initialView={toListView(saved.get(ordersView)?.value)}
      />
    </>
  );
}
