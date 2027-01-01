import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../../components/Remember";
import { readOrders } from "../../../orders/readOrders";
import { ClientBoard } from "../../components/ClientBoard";
import { readClients } from "../../readClients";

export const metadata: Metadata = { title: "Cliente · Bloque" };

export default async function ClientPage({ params }: PageProps<"/app/[businessId]/clients/[clientId]">) {
  const { businessId, clientId } = await params;
  const [clients, orders] = await Promise.all([readClients(businessId), readOrders(businessId)]);
  const client = clients.clients.find(({ id }) => id === clientId);
  if (!client) notFound();

  return (
    <>
      <Remember clients={clients} orders={orders} />
      <ClientBoard businessId={businessId} client={client} data={orders} today={venezuelaDay(new Date())} />
    </>
  );
}
