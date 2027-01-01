import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Remember } from "../../../components/Remember";
import { ClientForm } from "../../components/ClientForm";
import { readClients } from "../../readClients";

export const metadata: Metadata = { title: "Editar cliente · Bloque" };

export default async function EditClientPage({ params }: PageProps<"/app/[businessId]/clients/[clientId]/edit">) {
  const { businessId, clientId } = await params;
  const clients = await readClients(businessId);
  const client = clients.clients.find(({ id }) => id === clientId);
  if (!client) notFound();

  return (
    <>
      <Remember clients={clients} />
      <ClientForm businessId={businessId} data={clients} client={client} />
    </>
  );
}
