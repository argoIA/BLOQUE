import type { Metadata } from "next";
import { venezuelaDay } from "@/lib/days";
import { readClients } from "../../clients/readClients";
import { Remember } from "../../components/Remember";
import { NewOrder } from "../components/NewOrder";
import { readSale } from "../readOrders";

export const metadata: Metadata = { title: "Nuevo pedido · Bloque" };

export default async function NewOrderPage({ params }: PageProps<"/app/[businessId]/orders/new">) {
  const { businessId } = await params;
  const [clients, sale] = await Promise.all([readClients(businessId), readSale(businessId)]);

  return (
    <>
      <Remember clients={clients} sale={sale} />
      <NewOrder data={clients} sale={sale} today={venezuelaDay(new Date())} />
    </>
  );
}
