import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Remember } from "../../../components/Remember";
import { ClientBoard } from "../../components/ClientBoard";
import { readClients } from "../../readClients";

export const metadata: Metadata = { title: "Cliente · Bloque" };

export default async function ClientPage({ params }: PageProps<"/app/[businessId]/clients/[clientId]">) {
  const { businessId, clientId } = await params;
  const clients = await readClients(businessId);
  const client = clients.clients.find(({ id }) => id === clientId);
  if (!client) notFound();

  return (
    <>
      <Remember clients={clients} />
      <ClientBoard businessId={businessId} client={client} />
    </>
  );
}
