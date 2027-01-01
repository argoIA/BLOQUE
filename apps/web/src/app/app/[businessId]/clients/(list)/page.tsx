import type { Metadata } from "next";
import { Remember } from "../../components/Remember";
import { ClientsBoard } from "../components/ClientsBoard";
import { readClients } from "../readClients";

export const metadata: Metadata = { title: "Clientes · Bloque" };

export default async function ClientsPage({ params }: PageProps<"/app/[businessId]/clients">) {
  const { businessId } = await params;
  const clients = await readClients(businessId);

  return (
    <>
      <Remember clients={clients} />
      <ClientsBoard businessId={businessId} data={clients} />
    </>
  );
}
